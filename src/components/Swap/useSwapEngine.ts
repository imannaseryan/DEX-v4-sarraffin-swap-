'use client';

// Sarraff Swap v2 engine hook — all swap state and execution logic behind
// the homepage card (HomePage). Quotes come from the live swap Worker API
// (PancakeSwap direct, STON.fi, DeDust, 0x, Rango, Jupiter) with best-net
// selection and provider failover. A failed quote is shown as failed —
// there is no fallback rate anywhere in this file.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAccount, useChainId, useDisconnect, useSwitchChain } from 'wagmi';
import { openWalletSheet } from '@/lib/wallet/openSheet';
import { getBalance } from '@wagmi/core';
import { config } from '@/config';
import type { Lang } from '@/lib/content';
import { fetchPriceUsd, fetchSwapTx, fetchTokens } from '@/lib/swap/api';
import { SLIPPAGE_STORAGE_KEY } from '@/lib/swap/branding';
import { CHAINS, defaultPair, isNativeToken, isValidRecipientAddress } from '@/lib/swap/chains';
import { DEFAULT_SOURCE_CHAIN, hasThinPoolNote } from '@/lib/swap/config';
import { formatAmount, formatAmountInput, parseAmount } from '@/lib/swap/format';
import { SWAP_STRINGS, fill } from '@/lib/swap/i18n';
import { FALLBACK_TOKENS, fallbackToken } from '@/lib/swap/tokens';
import type { ChainKey, QuoteRequest, SwapResult, TokenInfo } from '@/lib/swap/types';
import { ensureEvmApproval, errorText, fetchErc20Meta, isUserRejection, readErc20Balance, sendEvmSwap } from './evmWallet';
import { useSwapQuote } from './useSwapQuote';

export type ExecPhase = 'idle' | 'approving' | 'swapping' | 'success' | 'failed';

export interface CtaState {
  kind:
    | 'swap-again'
    | 'busy'
    | 'connect-evm'
    | 'connect-ton'
    | 'connect-solana'
    | 'recipient'
    | 'switch-network'
    | 'disabled'
    | 'retry'
    | 'arm'
    | 'swap';
  label: string;
  disabled: boolean;
  onClick?: () => void;
}

function tokenFromList(list: TokenInfo[], address: string, chain: ChainKey): TokenInfo {
  return list.find((x) => x.address.toLowerCase() === address.toLowerCase()) ?? fallbackToken(chain, address);
}

export function useSwapEngine(lang: Lang = 'en', initialAmount = '100') {
  const t = SWAP_STRINGS[lang];
  const startChain: ChainKey = DEFAULT_SOURCE_CHAIN;

  const [sellChain, setSellChain] = useState<ChainKey>(startChain);
  const [buyChain, setBuyChain] = useState<ChainKey>(startChain);
  const [sellToken, setSellToken] = useState<TokenInfo>(() =>
    tokenFromList(FALLBACK_TOKENS[startChain], defaultPair(startChain).sell, startChain),
  );
  const [buyToken, setBuyToken] = useState<TokenInfo>(() =>
    tokenFromList(FALLBACK_TOKENS[startChain], defaultPair(startChain).buy, startChain),
  );
  const [sellTokens, setSellTokens] = useState<TokenInfo[]>(FALLBACK_TOKENS[startChain]);
  const [buyTokens, setBuyTokens] = useState<TokenInfo[]>(FALLBACK_TOKENS[startChain]);
  const [recipientInput, setRecipientInput] = useState('');
  const [amountIn, setAmountIn] = useState(initialAmount);
  const [slippageBps, setSlippageBps] = useState(50);
  const [armed, setArmed] = useState(false);
  const [execPhase, setExecPhase] = useState<ExecPhase>('idle');
  const [result, setResult] = useState<SwapResult | null>(null);
  const [failMessage, setFailMessage] = useState<string | null>(null);
  const [sellPriceUsd, setSellPriceUsd] = useState<number | null>(null);
  const [buyPriceUsd, setBuyPriceUsd] = useState<number | null>(null);
  const [sellBalance, setSellBalance] = useState<bigint | null>(null);
  const [buyBalance, setBuyBalance] = useState<bigint | null>(null);
  const [nativeBalance, setNativeBalance] = useState<bigint | null>(null);
  const [tonAddress, setTonAddress] = useState<string | null>(null);
  const [solAddress, setSolAddress] = useState<string | null>(null);
  const [solConnecting, setSolConnecting] = useState(false);
  const [tonConnecting, setTonConnecting] = useState(false);

  const { address: evmAddress, isConnected: evmConnected } = useAccount();
  const evmChainId = useChainId();
  const { switchChain, isPending: switching } = useSwitchChain();
  const { disconnect: disconnectEvm } = useDisconnect();
  // Connect CTAs open the Sarraff connect sheet (detection + deep links
  // live there) — never a wallet stack directly, so a missing provider
  // can't look like a dead button.
  const openEvmModal = () => openWalletSheet('evm');

  const sellDef = CHAINS[sellChain];
  const buyDef = CHAINS[buyChain];
  const sourceFamily = sellDef.family;
  const crossChain = sellChain !== buyChain;

  const sourceAddress =
    sourceFamily === 'evm' ? (evmConnected ? evmAddress ?? null : null)
    : sourceFamily === 'ton' ? tonAddress
    : solAddress;

  const crossFamily = buyDef.family !== sourceFamily;
  const destinationOnly = buyDef.crossChainOnly;
  const manualRecipient =
    destinationOnly && isValidRecipientAddress(buyChain, recipientInput) ? recipientInput.trim() : null;
  const recipientAddress = destinationOnly
    ? manualRecipient
    : !crossFamily
      ? sourceAddress
      : buyDef.family === 'evm'
        ? (evmConnected ? evmAddress ?? null : null)
        : buyDef.family === 'ton'
          ? tonAddress
          : solAddress;

  // --- persisted slippage ---
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SLIPPAGE_STORAGE_KEY);
      if (saved) {
        const v = parseInt(saved, 10);
        if (Number.isFinite(v) && v > 0 && v <= 500) setSlippageBps(v);
      }
    } catch {
      /* storage unavailable */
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

  // --- token lists ---
  useEffect(() => {
    let live = true;
    void fetchTokens(sellChain).then((list) => {
      if (!live) return;
      setSellTokens(list);
      setSellToken((prev) => tokenFromList(list, prev.address, sellChain));
    });
    return () => {
      live = false;
    };
  }, [sellChain]);

  useEffect(() => {
    let live = true;
    void fetchTokens(buyChain).then((list) => {
      if (!live) return;
      setBuyTokens(list);
      setBuyToken((prev) => tokenFromList(list, prev.address, buyChain));
    });
    return () => {
      live = false;
    };
  }, [buyChain]);

  // --- USD prices (display estimates only) ---
  useEffect(() => {
    let live = true;
    void fetchPriceUsd(sellChain, sellToken.address).then((p) => live && setSellPriceUsd(p));
    return () => {
      live = false;
    };
  }, [sellChain, sellToken.address]);

  useEffect(() => {
    let live = true;
    void fetchPriceUsd(buyChain, buyToken.address).then((p) => live && setBuyPriceUsd(p));
    return () => {
      live = false;
    };
  }, [buyChain, buyToken.address]);

  // --- TON wallet subscription (lazy) ---
  useEffect(() => {
    if (sourceFamily !== 'ton' && buyDef.family !== 'ton') return;
    let unsub: (() => void) | undefined;
    let live = true;
    void import('./tonWallet').then((m) => {
      if (!live) return;
      unsub = m.onTonWalletChange(setTonAddress);
    });
    return () => {
      live = false;
      unsub?.();
    };
  }, [sourceFamily, buyDef.family]);

  // --- Solana wallet subscription (lazy) ---
  // Keeps the card in sync with connects/disconnects made from the header
  // wallet system (same adapter singleton the engine signs with).
  useEffect(() => {
    if (sourceFamily !== 'solana' && buyDef.family !== 'solana') return;
    let unsub: (() => void) | undefined;
    let live = true;
    void import('./solanaWallet').then((m) => {
      if (!live) return;
      unsub = m.onSolanaWalletChange((s) => setSolAddress(s.address));
    });
    return () => {
      live = false;
      unsub?.();
    };
  }, [sourceFamily, buyDef.family]);

  // --- balances ---
  const refreshBalances = useCallback(async () => {
    setSellBalance(null);
    setBuyBalance(null);
    setNativeBalance(null);
    try {
      if (sourceFamily === 'evm' && evmAddress) {
        const sc = sellDef.evmChainId!;
        const native = await getBalance(config, { address: evmAddress, chainId: sc }).catch(() => null);
        if (native) setNativeBalance(native.value);
        if (isNativeToken(sellChain, sellToken.address)) {
          if (native) setSellBalance(native.value);
        } else {
          setSellBalance(await readErc20Balance(sc, sellToken.address, evmAddress));
        }
        if (buyDef.family === 'evm') {
          const bc = buyDef.evmChainId!;
          if (isNativeToken(buyChain, buyToken.address)) {
            const b = await getBalance(config, { address: evmAddress, chainId: bc }).catch(() => null);
            if (b) setBuyBalance(b.value);
          } else {
            setBuyBalance(await readErc20Balance(bc, buyToken.address, evmAddress));
          }
        }
      } else if (sourceFamily === 'ton' && tonAddress) {
        const m = await import('./tonWallet');
        const jettons = [sellToken, buyToken]
          .filter((tok) => tok.chain === 'ton' && !isNativeToken('ton', tok.address))
          .map((tok) => tok.address);
        const bals = await m.fetchTonBalances(tonAddress, jettons);
        setNativeBalance(bals.get('native') ?? null);
        setSellBalance(isNativeToken(sellChain, sellToken.address) ? bals.get('native') ?? null : bals.get(sellToken.address) ?? null);
        if (buyChain === 'ton') {
          setBuyBalance(isNativeToken(buyChain, buyToken.address) ? bals.get('native') ?? null : bals.get(buyToken.address) ?? null);
        }
      } else if (sourceFamily === 'solana' && solAddress) {
        const m = await import('./solanaWallet');
        const bals = await m.fetchSolanaBalances(solAddress);
        setNativeBalance(bals.get(CHAINS.solana.nativeAddress) ?? null);
        setSellBalance(bals.get(sellToken.address) ?? null);
        if (buyChain === 'solana') setBuyBalance(bals.get(buyToken.address) ?? null);
      }
    } catch {
      /* balances are best-effort; unknown balance never blocks quoting */
    }
  }, [sourceFamily, evmAddress, tonAddress, solAddress, sellChain, buyChain, sellToken, buyToken, sellDef.evmChainId, buyDef]);

  useEffect(() => {
    void refreshBalances();
  }, [refreshBalances]);

  // --- quote ---
  const sellAmountBase = useMemo(() => {
    if (!amountIn) return null;
    const v = parseAmount(amountIn, sellToken.decimals);
    return v !== null && v > 0n ? v : null;
  }, [amountIn, sellToken.decimals]);

  const sameToken = !crossChain && sellToken.address.toLowerCase() === buyToken.address.toLowerCase();

  const quoteRequest: QuoteRequest | null = useMemo(() => {
    if (!sellAmountBase || sameToken) return null;
    if (destinationOnly && !manualRecipient) return null;
    return {
      family: sourceFamily,
      chainId: sellDef.chainId,
      ...(crossChain ? { fromChainId: sellDef.chainId, toChainId: buyDef.chainId } : {}),
      sellToken: sellToken.address,
      buyToken: buyToken.address,
      sellAmount: sellAmountBase.toString(),
      ...(sourceAddress ? { taker: sourceAddress } : {}),
      ...((crossFamily || destinationOnly) && recipientAddress ? { recipient: recipientAddress } : {}),
      slippageBps,
    };
  }, [sellAmountBase, sameToken, destinationOnly, manualRecipient, sourceFamily, sellDef.chainId, buyDef.chainId, crossChain, sellToken.address, buyToken.address, sourceAddress, crossFamily, recipientAddress, slippageBps]);

  const quote = useSwapQuote(quoteRequest, execPhase !== 'success');
  const selectedQuote = quote.selected;

  useEffect(() => {
    setArmed(false);
  }, [selectedQuote?.quoteId, amountIn]);

  // --- derived display values ---
  const receiveText = selectedQuote ? formatAmount(selectedQuote.buyAmount, buyToken.decimals) : '';
  const sellUsd = sellPriceUsd !== null && amountIn ? parseFloat(amountIn) * sellPriceUsd : null;
  const buyUsd =
    buyPriceUsd !== null && selectedQuote
      ? (Number(BigInt(selectedQuote.buyAmount)) / 10 ** buyToken.decimals) * buyPriceUsd
      : null;

  const impactBps = selectedQuote?.priceImpactBps ?? null;
  const impactAmber = impactBps !== null && impactBps >= 500 && impactBps <= 1500;
  const impactRed = impactBps !== null && impactBps > 1500;

  const gasReserveBase = useMemo(() => {
    if (!isNativeToken(sellChain, sellToken.address)) return 0n;
    if (selectedQuote?.networkFeeUsd && sellPriceUsd && sellPriceUsd > 0) {
      const est = (selectedQuote.networkFeeUsd / sellPriceUsd) * 1.5;
      return parseAmount(est.toFixed(sellToken.decimals), sellToken.decimals) ?? 0n;
    }
    return parseAmount(sellDef.gasReserveFallback, sellToken.decimals) ?? 0n;
  }, [sellChain, sellToken, selectedQuote?.networkFeeUsd, sellPriceUsd, sellDef.gasReserveFallback]);

  const insufficientBalance =
    sellBalance !== null && sellAmountBase !== null && sellAmountBase > sellBalance;
  const insufficientGas =
    !insufficientBalance &&
    nativeBalance !== null &&
    sellAmountBase !== null &&
    (nativeBalance === 0n ||
      (isNativeToken(sellChain, sellToken.address) && sellAmountBase + gasReserveBase > nativeBalance));

  const wrongNetwork =
    sourceFamily === 'evm' && evmConnected && evmChainId !== sellDef.evmChainId;

  const thinPoolNoteApplies =
    hasThinPoolNote(sellChain, sellToken.address) || hasThinPoolNote(buyChain, buyToken.address);

  // --- handlers ---
  const applySellChain = (key: ChainKey) => {
    const wasSameChain = sellChain === buyChain;
    setSellChain(key);
    setSellToken(tokenFromList(FALLBACK_TOKENS[key], defaultPair(key).sell, key));
    setSellTokens(FALLBACK_TOKENS[key]);
    if (wasSameChain) {
      setBuyChain(key);
      setBuyToken(tokenFromList(FALLBACK_TOKENS[key], defaultPair(key).buy, key));
      setBuyTokens(FALLBACK_TOKENS[key]);
    }
    setExecPhase('idle');
    setResult(null);
    setFailMessage(null);
  };

  const applyBuyChain = (key: ChainKey) => {
    setBuyChain(key);
    setRecipientInput('');
    setBuyToken(tokenFromList(FALLBACK_TOKENS[key], defaultPair(key).buy, key));
    setBuyTokens(FALLBACK_TOKENS[key]);
    setExecPhase('idle');
    setResult(null);
    setFailMessage(null);
  };

  const flip = () => {
    if (buyDef.crossChainOnly || sellDef.crossChainOnly) return;
    const prevSellChain = sellChain;
    const prevBuyChain = buyChain;
    const prevSell = sellToken;
    const prevBuy = buyToken;
    setSellChain(prevBuyChain);
    setBuyChain(prevSellChain);
    setSellToken(prevBuy);
    setBuyToken(prevSell);
    setSellTokens(buyTokens);
    setBuyTokens(sellTokens);
    if (selectedQuote) {
      setAmountIn(formatAmountInput(selectedQuote.buyAmount, prevBuy.decimals));
    }
    setExecPhase('idle');
    setResult(null);
    setFailMessage(null);
  };

  const pickSellToken = (tok: TokenInfo) => {
    setSellToken(tok);
    if (!sellTokens.some((x) => x.address.toLowerCase() === tok.address.toLowerCase())) {
      setSellTokens([tok, ...sellTokens]);
    }
  };

  const pickBuyToken = (tok: TokenInfo) => {
    setBuyToken(tok);
    if (!buyTokens.some((x) => x.address.toLowerCase() === tok.address.toLowerCase())) {
      setBuyTokens([tok, ...buyTokens]);
    }
  };

  const applyMax = () => {
    if (sellBalance === null) return;
    let max = sellBalance;
    if (isNativeToken(sellChain, sellToken.address)) {
      max = sellBalance > gasReserveBase ? sellBalance - gasReserveBase : 0n;
    }
    setAmountIn(formatAmountInput(max, sellToken.decimals));
  };

  const resolveImport = useCallback(
    async (chain: ChainKey, address: string): Promise<TokenInfo | null> => {
      const def = CHAINS[chain];
      if (def.crossChainOnly) return null;
      try {
        if (def.family === 'evm') {
          const meta = await fetchErc20Meta(def.evmChainId!, address);
          return meta ? { chain, address, ...meta, imported: true } : null;
        }
        if (def.family === 'ton') {
          const m = await import('./tonWallet');
          const meta = await m.fetchJettonMeta(address);
          return meta ? { chain, address, ...meta, imported: true } : null;
        }
        if (def.family !== 'solana') return null;
        const m = await import('./solanaWallet');
        const decimals = await m.fetchMintDecimals(address);
        return decimals !== null
          ? { chain, address, symbol: address.slice(0, 4) + '…', name: address, decimals, imported: true }
          : null;
      } catch {
        return null;
      }
    },
    [],
  );

  const connectTon = async () => {
    setTonConnecting(true);
    try {
      const m = await import('./tonWallet');
      await m.connectTonWallet();
    } catch {
      /* modal closed by user */
    } finally {
      setTonConnecting(false);
    }
  };

  const connectSolana = async (kind: 'phantom' | 'solflare') => {
    setSolConnecting(true);
    setFailMessage(null);
    try {
      const m = await import('./solanaWallet');
      const addr = await m.connectSolanaWallet(kind);
      setSolAddress(addr);
    } catch (e) {
      setFailMessage(isUserRejection(e) ? t.walletRejected : errorText(e));
    } finally {
      setSolConnecting(false);
    }
  };

  const disconnectSource = async () => {
    if (sourceFamily === 'evm') disconnectEvm();
    else if (sourceFamily === 'ton') {
      const m = await import('./tonWallet');
      await m.disconnectTonWallet().catch(() => undefined);
      setTonAddress(null);
    } else {
      const m = await import('./solanaWallet');
      await m.disconnectSolanaWallet();
      setSolAddress(null);
    }
  };

  const execute = async () => {
    if (!selectedQuote) return;
    // Never sign against an old quote: re-quote first.
    if (quote.fetchedAt && Date.now() - quote.fetchedAt > 15000) {
      quote.refresh();
      setFailMessage(t.expiredRequote);
      return;
    }
    setFailMessage(null);
    setExecPhase('swapping');
    try {
      const tx = await fetchSwapTx(
        selectedQuote.quoteId,
        crossFamily || destinationOnly ? recipientAddress ?? undefined : undefined,
        sourceAddress ?? undefined,
      );
      let res: SwapResult = {
        receivedText: `${formatAmount(selectedQuote.buyAmount, buyToken.decimals)} ${buyToken.symbol}`,
      };
      if (tx.kind === 'evm') {
        const chainId = sellDef.evmChainId!;
        if (tx.approval) {
          await ensureEvmApproval(chainId, tx.approval, () => setExecPhase('approving'));
          setExecPhase('swapping');
        }
        const hash = await sendEvmSwap(chainId, tx);
        res = { ...res, txHash: hash, explorerUrl: sellDef.explorerTx(hash) };
      } else if (tx.kind === 'ton') {
        const m = await import('./tonWallet');
        const { hash } = await m.sendTonSwap(tx.messages, tx.validUntil);
        res = {
          ...res,
          txHash: hash,
          explorerUrl: hash ? CHAINS.ton.explorerTx(hash) : tonAddress ? CHAINS.ton.explorerAddress(tonAddress) : undefined,
        };
      } else {
        const m = await import('./solanaWallet');
        const signature = await m.signAndSendSolanaSwap(tx.transaction, tx.lastValidBlockHeight);
        res = { ...res, txHash: signature, explorerUrl: CHAINS.solana.explorerTx(signature) };
      }
      setResult(res);
      setExecPhase('success');
      void refreshBalances();
    } catch (e) {
      const msg = errorText(e);
      if (/expired|blockhash/i.test(msg) || (e instanceof Error && e.name.includes('Expired'))) {
        quote.refresh();
        setFailMessage(t.expiredRequote);
      } else {
        setFailMessage(isUserRejection(e) ? t.walletRejected : msg);
      }
      setExecPhase('failed');
    }
  };

  const resetAfterSuccess = () => {
    setExecPhase('idle');
    setResult(null);
    setAmountIn('');
    setArmed(false);
  };

  // --- CTA state machine (labels: original card wording where it exists) ---
  const cta: CtaState = (() => {
    if (execPhase === 'success') return { kind: 'swap-again', label: t.swapAgain, disabled: false, onClick: resetAfterSuccess };
    if (execPhase === 'approving') return { kind: 'busy', label: fill(t.approving, { token: sellToken.symbol }), disabled: true };
    if (execPhase === 'swapping') return { kind: 'busy', label: t.confirmInWallet, disabled: true };
    if (!sourceAddress) {
      if (sourceFamily === 'evm') return { kind: 'connect-evm', label: t.connectWallet, disabled: false, onClick: () => void openEvmModal() };
      if (sourceFamily === 'ton') return { kind: 'connect-ton', label: t.connectTonWallet, disabled: tonConnecting, onClick: () => openWalletSheet('ton') };
      return { kind: 'connect-solana', label: t.connectWallet, disabled: solConnecting, onClick: () => openWalletSheet('solana') };
    }
    if (destinationOnly && !manualRecipient) {
      return {
        kind: 'recipient',
        label: recipientInput.trim() ? fill(t.invalidRecipient, { chain: buyDef.name }) : t.enterRecipient,
        disabled: true,
      };
    }
    if (crossFamily && !recipientAddress) {
      if (buyDef.family === 'evm') return { kind: 'connect-evm', label: `${t.connectWallet} (${buyDef.name})`, disabled: false, onClick: () => void openEvmModal() };
      if (buyDef.family === 'ton') return { kind: 'connect-ton', label: t.connectTonWallet, disabled: tonConnecting, onClick: () => openWalletSheet('ton') };
      return { kind: 'connect-solana', label: t.connectWallet, disabled: solConnecting, onClick: () => openWalletSheet('solana') };
    }
    if (wrongNetwork) {
      return {
        kind: 'switch-network',
        label: fill(t.switchNetwork, { chain: sellDef.name }),
        disabled: switching,
        onClick: () => sellDef.evmChainId && switchChain({ chainId: sellDef.evmChainId }),
      };
    }
    if (sameToken) return { kind: 'disabled', label: t.sameTokenError, disabled: true };
    if (!sellAmountBase) return { kind: 'disabled', label: t.confirmSwap, disabled: true };
    if (quote.status === 'quoting') return { kind: 'busy', label: t.fetchingRoute, disabled: true };
    if (quote.status === 'quote-error') return { kind: 'retry', label: t.retry, disabled: false, onClick: quote.refresh };
    if (quote.status === 'no-route' || !selectedQuote) return { kind: 'disabled', label: t.noRoute, disabled: true };
    if (quote.status === 'stale') return { kind: 'retry', label: t.refreshQuote, disabled: false, onClick: quote.refresh };
    if (insufficientBalance) return { kind: 'disabled', label: fill(t.insufficientBalance, { token: sellToken.symbol }), disabled: true };
    if (insufficientGas) return { kind: 'disabled', label: fill(t.insufficientGas, { token: sellDef.nativeSymbol }), disabled: true };
    if (impactRed && !armed) return { kind: 'arm', label: t.understandSwapAnyway, disabled: false, onClick: () => setArmed(true) };
    return { kind: 'swap', label: t.confirmSwap, disabled: false, onClick: execute };
  })();

  return {
    t,
    // chains & tokens
    sellChain, buyChain, sellDef, buyDef, sourceFamily, crossChain, crossFamily, destinationOnly,
    sellToken, buyToken, sellTokens, buyTokens,
    applySellChain, applyBuyChain, pickSellToken, pickBuyToken, flip, resolveImport,
    // amounts & quote
    amountIn, setAmountIn, sellAmountBase, receiveText, sellUsd, buyUsd,
    quote, selectedQuote, impactBps, impactAmber, impactRed, thinPoolNoteApplies,
    // wallets & balances
    evmAddress, evmConnected, sourceAddress, recipientAddress, recipientInput, setRecipientInput, manualRecipient,
    sellBalance, buyBalance, applyMax, connectTon, connectSolana, disconnectSource, solConnecting, tonConnecting,
    // execution
    execPhase, result, failMessage, cta, armed,
    // settings
    slippageBps, changeSlippage,
  };
}
