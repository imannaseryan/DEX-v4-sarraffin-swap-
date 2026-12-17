"use client";

// /liquidity page composition: add-liquidity card + my-positions list,
// with the risk-acknowledgement gate and success modal shared by both.
import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAINS } from '@/lib/swap/chains';
import { formatAmount, shortenAddress } from '@/lib/swap/format';
import { SLIPPAGE_STORAGE_KEY } from '@/lib/swap/branding';
import type { ChainKey, TokenInfo } from '@/lib/swap/types';
import { errorText, isUserRejection } from '@/components/Swap/evmWallet';
import { usePrefs } from '@/components/Site/prefs';
import { useWalletState } from '@/components/Wallet/useWalletState';
import { openWalletSheet } from '@/lib/wallet/openSheet';
import { DEFAULT_SLIPPAGE_BPS, evmLiquidity } from '@/lib/liquidity/config';
import { liqCopy } from '@/lib/liquidity/copy';
import { executeEvmRemove, fetchEvmPositions, hasRiskAck, setRiskAck } from '@/lib/liquidity/evm';
import type { RemoveQuote } from '@/lib/liquidity/math';
import { executeTonRemove, fetchTonPositions } from '@/lib/liquidity/ton';
import type { LiqPhase, LiqResult, Position } from '@/lib/liquidity/types';
import AddLiquidity from './AddLiquidity/AddLiquidity';
import LiquidityDetails from './LiquidityDetails/LiquidityDetails';
import LiquidityEmpty from './LiquidityEmpty/LiquidityEmpty';
import ModalRiskLiquidity from './ModalRiskLiquidity/ModalRiskLiquidity';
import ModalSuccessQrCode from './ModalSuccessQrCode/ModalSuccessQrCode';
import RemoveAmount from './RemoveAmount/RemoveAmount';
import { Modal, TokenGlyph, formatShare } from './shared';
import shared from './shared.module.css';
import styles from './page.module.css';

type PositionsState =
  | { status: 'idle' | 'loading' | 'error'; list: Position[] }
  | { status: 'ready'; list: Position[] };

export default function LiquidityPageClient() {
  const { lang } = usePrefs();
  const copy = liqCopy(lang);
  const wallet = useWalletState();
  const [chain, setChain] = useState<ChainKey>('bnb');
  const [preset, setPreset] = useState<{ tokenA: TokenInfo; tokenB: TokenInfo; nonce: number } | null>(null);
  const [positions, setPositions] = useState<PositionsState>({ status: 'idle', list: [] });
  const [removeTarget, setRemoveTarget] = useState<Position | null>(null);
  const [removePhase, setRemovePhase] = useState<LiqPhase>('idle');
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [removeSlippage, setRemoveSlippage] = useState(DEFAULT_SLIPPAGE_BPS);
  const [riskOpen, setRiskOpen] = useState(false);
  const [success, setSuccess] = useState<{ heading: string; explorerUrl?: string } | null>(null);
  const pendingRisk = useRef<{ owner: string; action: () => void } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const chainDef = CHAINS[chain];
  const family = chainDef.family;
  const owner = family === 'ton' ? wallet.ton.address : family === 'evm' ? wallet.evm.address : null;
  const connected = family === 'ton' ? wallet.ton.connected : family === 'evm' ? wallet.evm.connected : false;
  const unavailable = family === 'evm' && !evmLiquidity(chain)?.available;

  const loadPositions = useCallback(async () => {
    if (!owner || family === 'solana' || unavailable) {
      setPositions({ status: 'ready', list: [] });
      return;
    }
    setPositions((p) => ({ status: 'loading', list: p.list }));
    try {
      const list = family === 'ton' ? await fetchTonPositions(owner) : await fetchEvmPositions(chain, owner);
      setPositions({ status: 'ready', list });
    } catch {
      setPositions({ status: 'error', list: [] });
    }
  }, [chain, family, owner, unavailable]);

  useEffect(() => {
    void loadPositions();
  }, [loadPositions]);

  const guardRisk = useCallback((addr: string, action: () => void) => {
    if (hasRiskAck(addr)) {
      action();
      return;
    }
    pendingRisk.current = { owner: addr, action };
    setRiskOpen(true);
  }, []);

  const onRiskAck = () => {
    const pending = pendingRisk.current;
    pendingRisk.current = null;
    setRiskOpen(false);
    if (pending) {
      setRiskAck(pending.owner);
      pending.action();
    }
  };

  const onAddSuccess = (result: LiqResult) => {
    setSuccess({ heading: copy.successAdd, explorerUrl: result.explorerUrl });
    void loadPositions();
  };

  const openRemove = (pos: Position) => {
    try {
      const saved = window.localStorage.getItem(SLIPPAGE_STORAGE_KEY);
      const n = saved ? parseInt(saved, 10) : NaN;
      if (Number.isFinite(n) && n > 0) setRemoveSlippage(n);
    } catch {
      /* ignore */
    }
    setRemoveError(null);
    setRemovePhase('idle');
    setRemoveTarget(pos);
  };

  const executeRemove = (quote: RemoveQuote) => {
    const pos = removeTarget;
    if (!pos || !owner) return;
    guardRisk(owner, () => {
      void (async () => {
        setRemoveError(null);
        const onPhase = (p: LiqPhase) => setRemovePhase(p);
        try {
          const result =
            pos.chain === 'ton'
              ? await executeTonRemove({ owner, position: pos, lpAmount: quote.liquidity, onPhase })
              : await executeEvmRemove({
                  chain: pos.chain,
                  owner,
                  position: pos,
                  liquidity: quote.liquidity,
                  minA: quote.minA,
                  minB: quote.minB,
                  onPhase,
                });
          setRemoveTarget(null);
          setRemovePhase('idle');
          setSuccess({ heading: copy.successRemove, explorerUrl: result.explorerUrl });
          void loadPositions();
        } catch (e) {
          setRemovePhase('failed');
          setRemoveError(isUserRejection(e) ? copy.walletRejected : errorText(e));
        }
      })();
    });
  };

  const addToPosition = (pos: Position) => {
    setPreset({ tokenA: pos.tokenA, tokenB: pos.tokenB, nonce: (preset?.nonce ?? 0) + 1 });
    cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={styles.wrap}>
      <h1 className={styles.title}>{copy.title}</h1>
      <p className={styles.intro}>{copy.intro}</p>

      <div className={styles.grid}>
        <div ref={cardRef} className={styles.cardCol}>
          <AddLiquidity
            key={preset?.nonce ?? 0}
            chain={chain}
            onChainChange={setChain}
            wallet={wallet}
            copy={copy}
            preset={preset}
            guardRisk={guardRisk}
            onSuccess={onAddSuccess}
          />
        </div>

        <section className={shared.card} aria-label={copy.myPositions}>
          <div className={styles.posHead}>
            <h2 className={shared.cardTitle}>{copy.myPositions}</h2>
            <button type="button" className={shared.ctaGhost} onClick={() => void loadPositions()} disabled={!owner}>
              {copy.refresh}
            </button>
          </div>
          <p className={shared.cardSub}>{copy.positionsSub}</p>

          {!connected || !owner ? (
            <LiquidityEmpty
              copy={copy}
              connectHint
              connectLabel={family === 'ton' ? copy.connectTon : copy.connectWallet}
              onConnect={() => openWalletSheet(family === 'ton' ? 'ton' : 'evm')}
            />
          ) : positions.status === 'loading' ? (
            <div className={shared.muted}>{copy.positionsLoading}</div>
          ) : positions.status === 'error' ? (
            <div className={styles.posError}>
              <div className={shared.error}>{copy.positionsError}</div>
              <button type="button" className={shared.ctaGhost} onClick={() => void loadPositions()}>
                {copy.tryAgain}
              </button>
            </div>
          ) : positions.list.length === 0 ? (
            <LiquidityEmpty copy={copy} />
          ) : (
            <div className={styles.posList}>
              {positions.list.map((pos) => (
                <article key={pos.id} className={styles.posCard}>
                  <div className={styles.posTop}>
                    <span className={styles.pairTokens}>
                      <TokenGlyph token={pos.tokenA} />
                      <TokenGlyph token={pos.tokenB} />
                      <b>
                        {pos.tokenA.symbol} / {pos.tokenB.symbol}
                      </b>
                    </span>
                    <span className={shared.badge}>
                      {copy.poolShare}: {formatShare(pos.shareBps)}
                    </span>
                  </div>
                  <LiquidityDetails
                    rows={[
                      {
                        label: copy.underlying,
                        value: (
                          <span dir="ltr">
                            {formatAmount(pos.amountA, pos.tokenA.decimals, 6)} {pos.tokenA.symbol} ·{' '}
                            {formatAmount(pos.amountB, pos.tokenB.decimals, 6)} {pos.tokenB.symbol}
                          </span>
                        ),
                      },
                      {
                        label: copy.lpBalance,
                        value: <span dir="ltr">{formatAmount(pos.lpBalance, pos.lpDecimals, 6)}</span>,
                      },
                      {
                        label: copy.poolReserves,
                        value: (
                          <span dir="ltr">
                            {formatAmount(pos.reserveA, pos.tokenA.decimals, 4)} {pos.tokenA.symbol} ·{' '}
                            {formatAmount(pos.reserveB, pos.tokenB.decimals, 4)} {pos.tokenB.symbol}
                          </span>
                        ),
                      },
                      {
                        label: copy.poolAddress,
                        value: (
                          <a href={chainDef.explorerAddress(pos.pair)} target="_blank" rel="noreferrer" dir="ltr">
                            {shortenAddress(pos.pair, 8, 6)}
                          </a>
                        ),
                      },
                    ]}
                  />
                  <div className={styles.posActions}>
                    <button type="button" className={shared.ctaGhost} onClick={() => addToPosition(pos)}>
                      {copy.addMore}
                    </button>
                    <button type="button" className={shared.cta} onClick={() => openRemove(pos)}>
                      {copy.remove}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal
        open={removeTarget !== null}
        title={copy.removeTitle}
        onClose={() => setRemoveTarget(null)}
        closeLabel={copy.close}
      >
        {removeTarget && (
          <RemoveAmount
            position={removeTarget}
            slippageBps={removeSlippage}
            phase={removePhase}
            error={removeError}
            onExecute={executeRemove}
            copy={copy}
          />
        )}
      </Modal>

      <ModalRiskLiquidity open={riskOpen} copy={copy} onAck={onRiskAck} onCancel={() => setRiskOpen(false)} />
      <ModalSuccessQrCode
        open={success !== null}
        copy={copy}
        heading={success?.heading ?? ''}
        explorerUrl={success?.explorerUrl}
        onClose={() => setSuccess(null)}
      />
    </div>
  );
}
