"use client";

// Add-liquidity card (owner's AddLiquidity role): chain selector, pair
// pickers, pool state, ratio auto-filled amounts, slippage, pool-share and
// fee details, and the create/approve/add execution flow for PancakeSwap V2
// (EVM) and STON.fi v2 (TON). Solana shows a truthful coming-soon panel;
// EVM chains without PancakeSwap V2 show a truthful unavailable panel.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHAINS, defaultPair } from '@/lib/swap/chains';
import { EVM_NATIVE, TON_NATIVE } from '@/lib/swap/config';
import { formatAmount, formatAmountInput, parseAmount, rateText } from '@/lib/swap/format';
import { SLIPPAGE_STORAGE_KEY } from '@/lib/swap/branding';
import { FALLBACK_TOKENS } from '@/lib/swap/tokens';
import type { ChainKey, TokenInfo } from '@/lib/swap/types';
import { errorText, fetchErc20Meta, isUserRejection } from '@/components/Swap/evmWallet';
import type { WalletState } from '@/components/Wallet/useWalletState';
import { openWalletSheet } from '@/lib/wallet/openSheet';
import { DEFAULT_SLIPPAGE_BPS, LIQUIDITY_CHAINS, PANCAKE_V2_POOL_FEE_BPS, SLIPPAGE_OPTIONS_BPS, STON_LP_DECIMALS, evmLiquidity } from '@/lib/liquidity/config';
import { fill, type LiqCopy } from '@/lib/liquidity/copy';
import { executeEvmAdd, fetchEvmBalances, fetchPoolState } from '@/lib/liquidity/evm';
import { matchAmount, quoteAdd } from '@/lib/liquidity/math';
import { estimateTonGasNeeded, executeTonAdd, fetchTonPoolState } from '@/lib/liquidity/ton';
import type { LiqPhase, LiqResult, PoolState } from '@/lib/liquidity/types';
import AddAmount from '../AddAmount/AddAmount';
import LiquidityDetails from '../LiquidityDetails/LiquidityDetails';
import SelectAPair from '../SelectAPair/SelectAPair';
import SelectAPool from '../SelectAPool/SelectAPool';
import { formatShare } from '../shared';
import shared from '../shared.module.css';
import styles from './index.module.css';

function defaultTokens(chain: ChainKey): { a: TokenInfo; b: TokenInfo } {
  const list = FALLBACK_TOKENS[chain];
  const pair = defaultPair(chain);
  const find = (addr: string) => list.find((t) => t.address.toLowerCase() === addr.toLowerCase());
  let a = find(pair.sell) ?? list[0];
  let b = find(pair.buy) ?? list[1] ?? list[0];
  // Prefer the native coin over its wrapped form as the default second side.
  const def = evmLiquidity(chain);
  if (def?.wrappedNative && b.address.toLowerCase() === def.wrappedNative.toLowerCase()) {
    b = find(EVM_NATIVE) ?? b;
  }
  if (a.address.toLowerCase() === b.address.toLowerCase()) {
    b = list.find((t) => t.address.toLowerCase() !== a.address.toLowerCase()) ?? b;
  }
  return { a, b };
}

export default function AddLiquidity({
  chain,
  onChainChange,
  wallet,
  copy,
  preset,
  guardRisk,
  onSuccess,
}: {
  chain: ChainKey;
  onChainChange: (c: ChainKey) => void;
  wallet: WalletState;
  copy: LiqCopy;
  preset?: { tokenA: TokenInfo; tokenB: TokenInfo } | null;
  guardRisk: (owner: string, action: () => void) => void;
  onSuccess: (result: LiqResult) => void;
}) {
  const chainDef = CHAINS[chain];
  const family = chainDef.family;
  const evmDef = evmLiquidity(chain);
  const unavailable = family === 'evm' && !evmDef?.available;

  const [tokenA, setTokenA] = useState<TokenInfo>(() => preset?.tokenA ?? defaultTokens(chain).a);
  const [tokenB, setTokenB] = useState<TokenInfo>(() => preset?.tokenB ?? defaultTokens(chain).b);
  const [amountA, setAmountA] = useState('');
  const [amountB, setAmountB] = useState('');
  const [slippageBps, setSlippageBps] = useState(DEFAULT_SLIPPAGE_BPS);
  const [pool, setPool] = useState<PoolState>({ status: 'loading' });
  const [balances, setBalances] = useState<Map<string, bigint>>(new Map());
  const [phase, setPhase] = useState<LiqPhase>('idle');
  const [phaseToken, setPhaseToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [picker, setPicker] = useState<'a' | 'b' | null>(null);
  const [imported, setImported] = useState<TokenInfo[]>([]);
  const lastEdited = useRef<'a' | 'b'>('a');
  const prevChain = useRef(chain);

  const owner = family === 'ton' ? wallet.ton.address : family === 'evm' ? wallet.evm.address : null;
  const connected = family === 'ton' ? wallet.ton.connected : wallet.evm.connected;
  const wrongChain = family === 'evm' && connected && wallet.evm.chainId !== chainDef.evmChainId;

  const tokens = useMemo(() => {
    const base = FALLBACK_TOKENS[chain];
    const extra = imported.filter((t) => !base.some((x) => x.address.toLowerCase() === t.address.toLowerCase()));
    return [...base, ...extra];
  }, [chain, imported]);

  // Reset tokens when the chain changes (not on first mount — preset wins).
  useEffect(() => {
    if (prevChain.current === chain) return;
    prevChain.current = chain;
    const d = defaultTokens(chain);
    setTokenA(d.a);
    setTokenB(d.b);
    setAmountA('');
    setAmountB('');
    setImported([]);
    setError(null);
    setPhase('idle');
  }, [chain]);

  // Persisted slippage (shared with the swap card).
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SLIPPAGE_STORAGE_KEY);
      const n = saved ? parseInt(saved, 10) : NaN;
      if (Number.isFinite(n) && n > 0) setSlippageBps(n);
    } catch {
      /* ignore */
    }
  }, []);
  const changeSlippage = (bps: number) => {
    setSlippageBps(bps);
    try {
      window.localStorage.setItem(SLIPPAGE_STORAGE_KEY, String(bps));
    } catch {
      /* ignore */
    }
  };

  // Pool state.
  useEffect(() => {
    if (family === 'solana' || unavailable) return;
    let live = true;
    setPool({ status: 'loading' });
    const load = family === 'ton' ? fetchTonPoolState(tokenA, tokenB) : fetchPoolState(chain, tokenA, tokenB);
    void load.then((p) => {
      if (live) setPool(p);
    });
    return () => {
      live = false;
    };
  }, [chain, family, tokenA, tokenB, unavailable]);

  // Balances.
  const refreshBalances = useCallback(async () => {
    if (!owner) {
      setBalances(new Map());
      return;
    }
    if (family === 'evm') {
      setBalances(await fetchEvmBalances(chain, owner, [tokenA, tokenB]));
    } else if (family === 'ton') {
      try {
        const m = await import('@/components/Swap/tonWallet');
        const masters = [tokenA, tokenB].filter((t) => t.address !== TON_NATIVE).map((t) => t.address);
        const raw = await m.fetchTonBalances(owner, masters);
        const out = new Map<string, bigint>();
        const nativeBal = raw.get('native');
        if (nativeBal !== undefined) out.set(TON_NATIVE, nativeBal);
        for (const t of [tokenA, tokenB]) {
          const v = raw.get(t.address);
          if (v !== undefined) out.set(t.address, v);
        }
        setBalances(out);
      } catch {
        /* best effort */
      }
    }
  }, [chain, family, owner, tokenA, tokenB]);

  useEffect(() => {
    void refreshBalances();
  }, [refreshBalances]);

  const balanceA = balances.get(tokenA.address) ?? null;
  const balanceB = balances.get(tokenB.address) ?? null;

  const amtA = parseAmount(amountA, tokenA.decimals);
  const amtB = parseAmount(amountB, tokenB.decimals);

  const autofill = useCallback(
    (side: 'a' | 'b', value: string) => {
      if (pool.status !== 'exists' || pool.reserveA === undefined || pool.reserveB === undefined) return;
      if (side === 'a') {
        const parsed = parseAmount(value, tokenA.decimals);
        setAmountB(parsed && parsed > 0n ? formatAmountInput(matchAmount(parsed, pool.reserveA, pool.reserveB), tokenB.decimals) : '');
      } else {
        const parsed = parseAmount(value, tokenB.decimals);
        setAmountA(parsed && parsed > 0n ? formatAmountInput(matchAmount(parsed, pool.reserveB, pool.reserveA), tokenA.decimals) : '');
      }
    },
    [pool, tokenA.decimals, tokenB.decimals],
  );

  const onAmountA = (v: string) => {
    lastEdited.current = 'a';
    setAmountA(v);
    autofill('a', v);
  };
  const onAmountB = (v: string) => {
    lastEdited.current = 'b';
    setAmountB(v);
    autofill('b', v);
  };

  // When the pool (re)loads, re-sync the non-edited side.
  useEffect(() => {
    if (pool.status === 'exists') {
      if (lastEdited.current === 'a' && amountA) autofill('a', amountA);
      if (lastEdited.current === 'b' && amountB) autofill('b', amountB);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool.status, pool.reserveA, pool.reserveB]);

  const onMax = (side: 'a' | 'b') => {
    const token = side === 'a' ? tokenA : tokenB;
    const bal = side === 'a' ? balanceA : balanceB;
    if (bal === null) return;
    let max = bal;
    const isNative = token.address === EVM_NATIVE || token.address === TON_NATIVE;
    if (isNative) {
      const reserve =
        family === 'ton' ? 500_000_000n : (parseAmount(chainDef.gasReserveFallback, token.decimals) ?? 0n);
      max = bal > reserve ? bal - reserve : 0n;
    }
    const text = formatAmountInput(max, token.decimals);
    if (side === 'a') onAmountA(text);
    else onAmountB(text);
  };

  const quote = useMemo(() => {
    if (!amtA || !amtB || pool.status === 'loading' || pool.status === 'error') return null;
    return quoteAdd({
      reserveA: pool.reserveA ?? 0n,
      reserveB: pool.reserveB ?? 0n,
      totalSupply: pool.totalSupply ?? 0n,
      amtA,
      amtB,
      slippageBps,
      isNew: pool.status === 'new',
    });
  }, [amtA, amtB, pool, slippageBps]);

  const resolveImport = useCallback(
    async (c: ChainKey, address: string): Promise<TokenInfo | null> => {
      if (CHAINS[c].family === 'evm' && CHAINS[c].evmChainId) {
        const meta = await fetchErc20Meta(CHAINS[c].evmChainId as number, address);
        return meta ? { chain: c, address, symbol: meta.symbol, name: meta.name, decimals: meta.decimals, imported: true } : null;
      }
      if (CHAINS[c].family === 'ton') {
        const m = await import('@/components/Swap/tonWallet');
        const meta = await m.fetchJettonMeta(address);
        return meta ? { chain: c, address, symbol: meta.symbol, name: meta.name, decimals: meta.decimals, imported: true } : null;
      }
      return null;
    },
    [],
  );

  const pickToken = (side: 'a' | 'b', tok: TokenInfo) => {
    if (tok.imported) setImported((prev) => (prev.some((t) => t.address === tok.address) ? prev : [...prev, tok]));
    if (side === 'a') setTokenA(tok);
    else setTokenB(tok);
    setAmountA('');
    setAmountB('');
    setError(null);
  };

  const busy = phase === 'creating' || phase === 'approving' || phase === 'adding' || phase === 'confirming';
  const sameToken = tokenA.address.toLowerCase() === tokenB.address.toLowerCase();
  const insufficientA = balanceA !== null && !!amtA && amtA > balanceA;
  const insufficientB = balanceB !== null && !!amtB && amtB > balanceB;
  const tonGasShort = useMemo(() => {
    if (family !== 'ton' || !amtA || !amtB) return false;
    const tonBal = balances.get(TON_NATIVE);
    if (tonBal === undefined) return false;
    const hasTonSide = tokenA.address === TON_NATIVE || tokenB.address === TON_NATIVE;
    const tonAmt = tokenA.address === TON_NATIVE ? amtA : tokenB.address === TON_NATIVE ? amtB : 0n;
    return tonBal < estimateTonGasNeeded(hasTonSide, tonAmt);
  }, [family, amtA, amtB, balances, tokenA, tokenB]);

  const doAdd = async () => {
    if (!owner || !amtA || !amtB || !quote?.valid) return;
    setError(null);
    const onPhase = (p: LiqPhase, sym?: string) => {
      setPhase(p);
      if (sym) setPhaseToken(sym);
    };
    try {
      let result: LiqResult;
      if (family === 'ton') {
        result = await executeTonAdd({
          owner,
          tokenA,
          tokenB,
          amtA: quote.optA,
          amtB: quote.optB,
          estLp: quote.estLp,
          slippageBps,
          pool,
          onPhase,
        });
      } else {
        result = await executeEvmAdd({
          chain,
          owner,
          tokenA,
          tokenB,
          amtA,
          amtB,
          minA: quote.minA,
          minB: quote.minB,
          pool,
          onPhase,
        });
      }
      setPhase('success');
      setAmountA('');
      setAmountB('');
      onSuccess(result);
      void refreshBalances();
      const fresh = family === 'ton' ? await fetchTonPoolState(tokenA, tokenB) : await fetchPoolState(chain, tokenA, tokenB);
      setPool(fresh);
      setPhase('idle');
    } catch (e) {
      setPhase('failed');
      setError(isUserRejection(e) ? copy.walletRejected : errorText(e));
    }
  };

  const cta = (() => {
    if (!connected) {
      return {
        label: family === 'ton' ? copy.connectTon : copy.connectWallet,
        disabled: false,
        onClick: () => openWalletSheet(family === 'ton' ? 'ton' : 'evm'),
      };
    }
    if (wrongChain) {
      return {
        label: `${copy.switchNetwork}: ${chainDef.name}`,
        disabled: wallet.evm.switching,
        onClick: () => chainDef.evmChainId && wallet.evm.switchNetwork(chainDef.evmChainId),
      };
    }
    if (busy) {
      const label =
        phase === 'creating'
          ? copy.creatingPool
          : phase === 'approving'
            ? fill(copy.approving, { token: phaseToken || tokenA.symbol })
            : phase === 'confirming'
              ? copy.confirmInWallet
              : copy.adding;
      return { label, disabled: true, onClick: () => undefined };
    }
    if (sameToken) return { label: copy.sameToken, disabled: true, onClick: () => undefined };
    if (!amtA || !amtB || !quote?.valid) return { label: copy.enterAmounts, disabled: true, onClick: () => undefined };
    if (insufficientA) return { label: fill(copy.insufficient, { token: tokenA.symbol }), disabled: true, onClick: () => undefined };
    if (insufficientB) return { label: fill(copy.insufficient, { token: tokenB.symbol }), disabled: true, onClick: () => undefined };
    if (tonGasShort) return { label: copy.insufficientGasTon, disabled: true, onClick: () => undefined };
    return {
      label: pool.status === 'new' ? copy.createAndAdd : copy.addLiquidity,
      disabled: false,
      onClick: () => owner && guardRisk(owner, () => void doAdd()),
    };
  })();

  const lpDecimals = family === 'ton' ? STON_LP_DECIMALS : 18;
  const detailRows =
    quote?.valid && amtA && amtB
      ? [
          {
            label: pool.status === 'new' ? copy.initialPrice : copy.rate,
            value: (
              <span dir="ltr">
                {pool.status === 'exists' && pool.reserveA !== undefined && pool.reserveB !== undefined
                  ? rateText(pool.reserveA.toString(), tokenA.decimals, tokenA.symbol, pool.reserveB.toString(), tokenB.decimals, tokenB.symbol)
                  : rateText(amtA.toString(), tokenA.decimals, tokenA.symbol, amtB.toString(), tokenB.decimals, tokenB.symbol)}
              </span>
            ),
          },
          { label: copy.shareAfter, value: formatShare(quote.shareBps) },
          {
            label: copy.estLp,
            value: <span dir="ltr">{formatAmount(quote.estLp, lpDecimals, 6)}</span>,
          },
          {
            label: copy.minAmounts,
            value: (
              <span dir="ltr">
                {formatAmount(quote.minA, tokenA.decimals, 6)} {tokenA.symbol} · {formatAmount(quote.minB, tokenB.decimals, 6)}{' '}
                {tokenB.symbol}
              </span>
            ),
          },
          {
            label: copy.lpFee,
            value:
              family === 'ton'
                ? pool.lpFeeBps !== undefined
                  ? `${(pool.lpFeeBps / 100).toLocaleString('en-US', { maximumFractionDigits: 2 })}%`
                  : '—'
                : `${PANCAKE_V2_POOL_FEE_BPS / 100}%`,
          },
          { label: copy.sarraffFee, value: copy.sarraffFeeValue },
        ]
      : [];

  return (
    <section className={shared.card} aria-label={copy.addTitle}>
      <div className={styles.head}>
        <h2 className={shared.cardTitle}>{copy.addTitle}</h2>
        <span className={shared.badge}>
          {family === 'ton'
            ? copy.viaSton
            : family === 'solana'
              ? copy.viaSoon
              : unavailable
                ? copy.viaUnavailable
                : copy.viaPancake}
        </span>
      </div>

      <div className={styles.chainRow}>
        <label className={styles.chainPick}>
          <span className={shared.label}>{copy.network}</span>
          <select
            className={shared.select}
            value={chain}
            onChange={(e) => onChainChange(e.target.value as ChainKey)}
            aria-label={copy.selectNetwork}
          >
            {LIQUIDITY_CHAINS.map((c) => (
              <option key={c} value={c}>
                {CHAINS[c].name}
              </option>
            ))}
          </select>
        </label>
        {family !== 'solana' && !unavailable && (
          <label className={styles.chainPick}>
            <span className={shared.label}>{copy.slippage}</span>
            <select
              className={shared.select}
              value={slippageBps}
              onChange={(e) => changeSlippage(parseInt(e.target.value, 10))}
              aria-label={copy.slippage}
            >
              {SLIPPAGE_OPTIONS_BPS.map((bps) => (
                <option key={bps} value={bps}>
                  {bps / 100}%
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {family === 'solana' ? (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>{copy.solanaTitle}</h3>
          <p className={shared.muted}>{copy.solanaBody}</p>
        </div>
      ) : unavailable ? (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>{copy.unavailableTitle}</h3>
          <p className={shared.muted}>{copy.unavailableBody}</p>
        </div>
      ) : (
        <div className={styles.form}>
          <div className={shared.label}>{copy.selectPair}</div>
          <AddAmount
            tokenA={tokenA}
            tokenB={tokenB}
            amountA={amountA}
            amountB={amountB}
            balanceA={balanceA}
            balanceB={balanceB}
            onAmountA={onAmountA}
            onAmountB={onAmountB}
            onPickA={() => setPicker('a')}
            onPickB={() => setPicker('b')}
            onMaxA={() => onMax('a')}
            onMaxB={() => onMax('b')}
            copy={copy}
          />
          <SelectAPool pool={pool} tokenA={tokenA} tokenB={tokenB} explorerAddress={chainDef.explorerAddress} copy={copy} />
          {pool.status === 'new' && connected && !wrongChain && <div className={shared.muted}>{copy.stepCreate} → {copy.stepAdd}</div>}
          <LiquidityDetails rows={detailRows} feeTitle={copy.feeTitle} feeBody={family === 'ton' ? copy.feeBodyTon : copy.feeBodyEvm} />
          {error && <div className={shared.error}>{error}</div>}
          <button type="button" className={shared.cta} disabled={cta.disabled} onClick={cta.onClick}>
            {busy && <span className={shared.spin} aria-hidden="true" />}
            {cta.label}
          </button>
        </div>
      )}

      <SelectAPair
        open={picker !== null}
        chain={chain}
        tokens={tokens}
        selected={picker === 'b' ? tokenB : tokenA}
        disabledAddress={picker === 'b' ? tokenA.address : tokenB.address}
        onPick={(tok) => pickToken(picker === 'b' ? 'b' : 'a', tok)}
        onClose={() => setPicker(null)}
        resolveImport={resolveImport}
        copy={copy}
      />
    </section>
  );
}
