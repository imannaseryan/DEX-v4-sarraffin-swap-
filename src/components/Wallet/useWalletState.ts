"use client";

// Unified wallet state for the header tag and every page that needs a
// connected wallet (swap, liquidity, mint). One system over the three
// chain families, mirroring BlockBazar's connect pattern: pick a network
// family, connect through that family's standard flow, see address +
// network, switch networks, disconnect. Several families can stay
// connected at once; the header tag displays one of them (the user's
// pick, falling back to any connected family).
//
// EVM goes through wagmi/Reown (WalletConnect sessions included) when the
// owner's Reown project id is configured; without it, injected
// browser-extension wallets connect directly through the Sarraff modal
// (see src/config/index.ts). TON and Solana stacks load lazily on first
// use, like the swap engine. All three read the same singletons the swap
// engine reads (shared wagmi config, tonWallet / solanaWallet modules),
// so a connection made here is the connection the swap executes with.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAccount, useConfig, useConnect, useDisconnect, useSwitchChain } from 'wagmi';
import { openEvmWalletModal } from '@/lib/wallet/evmModal';
import type { WalletFamily } from '@/lib/wallet/openSheet';
import { hasProjectId } from '@/config';
import { CHAINS } from '@/lib/swap/chains';
import { SWAP_CHAINS } from '@/lib/swap/config';
import type { ChainKey } from '@/lib/swap/types';

export type { WalletFamily };

export interface EvmNetworkOption {
  key: ChainKey;
  chainId: number;
  name: string;
  shortName: string;
}

export const EVM_NETWORKS: EvmNetworkOption[] = SWAP_CHAINS.filter(
  (c) => c.enabled && c.family === 'evm' && c.evmChainId,
).map((c) => ({ key: c.key, chainId: c.evmChainId as number, name: c.name, shortName: c.shortName }));

export type WalletErrorCode = 'rejected' | 'no-wallet' | 'switch-failed' | 'generic';

export interface WalletError {
  code: WalletErrorCode;
  /** Short raw wallet message, shown only for generic failures. */
  detail?: string;
}

export interface EvmConnectorOption {
  id: string;
  name: string;
  icon?: string;
  /** Browser-extension (injected / EIP-6963) connector — safe direct-connect target. */
  injected: boolean;
}

export interface ConnectedWalletInfo {
  family: WalletFamily;
  address: string;
  /** Short tag label: BSC, ETH, TON, Solana, or "Chain 123". */
  networkLabel: string;
  /** Full network name for the modal summary. */
  networkFull: string;
  explorerUrl: string | null;
}

export interface WalletState {
  evm: {
    address: string | null;
    connected: boolean;
    chainId: number | null;
    /** Short tag label (BSC / ETH / …), or "Chain <id>" when unsupported. */
    networkName: string | null;
    networkFullName: string | null;
    /** True when the wallet sits on a chain Sarraff swaps do not support. */
    unsupported: boolean;
    connectorName: string | null;
    explorerUrl: string | null;
    connecting: boolean;
    switching: boolean;
    switchingTo: number | null;
    /** True when the Reown project id is set (WalletConnect QR available). */
    hasWalletConnect: boolean;
    /**
     * Wallets actually detected in this browser (EIP-6963 named wallets,
     * plus the generic injected connector only when a provider exists).
     * Empty on mobile browsers without a wallet — the sheet then shows
     * wallet-app deep links instead of a dead connect button.
     */
    connectors: EvmConnectorOption[];
    /** True when an injected EVM provider (window.ethereum) exists. */
    hasInjectedProvider: boolean;
    /** Re-run provider detection (sheet open, autoconnect polling). */
    refreshDetected: () => void;
    error: WalletError | null;
    connect: () => void;
    connectWithConnector: (connectorId: string) => void;
    disconnect: () => void;
    switchNetwork: (chainId: number) => void;
    clearError: () => void;
  };
  ton: {
    address: string | null;
    connected: boolean;
    connecting: boolean;
    appName: string | null;
    explorerUrl: string | null;
    error: WalletError | null;
    connect: () => void;
    disconnect: () => void;
    clearError: () => void;
  };
  solana: {
    address: string | null;
    connected: boolean;
    connecting: boolean;
    kind: 'phantom' | 'solflare' | null;
    explorerUrl: string | null;
    detected: { phantom: boolean; solflare: boolean };
    error: WalletError | null;
    connect: (kind: 'phantom' | 'solflare') => void;
    disconnect: () => void;
    refreshDetected: () => void;
    clearError: () => void;
  };
  /** Family the user picked for the header tag (persisted). */
  displayFamily: WalletFamily;
  setDisplayFamily: (f: WalletFamily) => void;
  /** Family actually shown: the pick when connected, else any connected. */
  effectiveFamily: WalletFamily;
  /** Tag label: connected network name, or null when nothing connected. */
  displayNetwork: string | null;
  displayAddress: string | null;
  anyConnected: boolean;
  connectedCount: number;
  connectedList: ConnectedWalletInfo[];
  disconnectAll: () => void;
}

const FAMILY_KEY = 'sarraff-wallet-family';
const FAMILY_ORDER: WalletFamily[] = ['evm', 'ton', 'solana'];

function classifyError(e: unknown, fallback: WalletErrorCode = 'generic'): WalletError {
  const msg = e instanceof Error ? e.message : String(e ?? '');
  const name = e instanceof Error ? e.name : '';
  const code = (e as { code?: unknown } | null)?.code;
  if (code === 4001 || /rejected|denied|user refused|cancelled|canceled/i.test(msg)) {
    return { code: 'rejected' };
  }
  if (
    /WalletNotReady|WalletNotInstalled/i.test(name) ||
    /no wallet|not detected|not installed|no provider|provider not found|wallet not ready/i.test(msg)
  ) {
    return { code: 'no-wallet' };
  }
  if (fallback === 'switch-failed') return { code: 'switch-failed' };
  return { code: 'generic', detail: msg ? msg.slice(0, 140) : undefined };
}

function detectSolanaWallets(): { phantom: boolean; solflare: boolean } {
  if (typeof window === 'undefined') return { phantom: false, solflare: false };
  const w = window as unknown as {
    phantom?: { solana?: { isPhantom?: boolean } };
    solana?: { isPhantom?: boolean };
    solflare?: { isSolflare?: boolean };
  };
  return {
    phantom: !!(w.phantom?.solana?.isPhantom || w.solana?.isPhantom),
    solflare: !!w.solflare?.isSolflare,
  };
}

export function useWalletState(): WalletState {
  // ---- EVM (wagmi / Reown) ----
  const account = useAccount();
  const wagmiConfig = useConfig();
  const { disconnect: disconnectEvm } = useDisconnect();
  const { switchChain, isPending: switching, variables: switchVars } = useSwitchChain();
  const { connect: wagmiConnect, connectors, isPending: evmConnectPending, reset: resetConnect } = useConnect();
  const connectTimer = useRef<number | undefined>(undefined);
  const [evmConnectTimedOut, setEvmConnectTimedOut] = useState(false);
  // User-initiated connect in flight. wagmi's ambient isConnecting can
  // stick on while AppKit initializes (e.g. unreachable project config);
  // the Connect button must never be held hostage by that state.
  const [evmAttempting, setEvmAttempting] = useState(false);
  const [evmError, setEvmError] = useState<WalletError | null>(null);

  const evmConnected = account.isConnected;
  const evmAddress = evmConnected ? account.address ?? null : null;
  // account.chainId is the wallet's actual chain, including chains outside
  // the wagmi config — the tag must label those truthfully.
  const evmChainId = evmConnected ? account.chainId ?? null : null;

  const evmNetwork = useMemo(() => {
    if (!evmConnected || evmChainId === null) {
      return { short: null as string | null, full: null as string | null, unsupported: false, explorerUrl: null as string | null };
    }
    const opt = EVM_NETWORKS.find((n) => n.chainId === evmChainId);
    const wagmiChain = wagmiConfig.chains.find((c) => c.id === evmChainId);
    const explorerBase = wagmiChain?.blockExplorers?.default?.url;
    const explorerUrl = evmAddress
      ? explorerBase
        ? `${explorerBase}/address/${evmAddress}`
        : opt
          ? CHAINS[opt.key].explorerAddress(evmAddress)
          : null
      : null;
    if (opt) {
      return {
        short: opt.key === 'bnb' ? 'BSC' : opt.shortName,
        full: opt.name,
        unsupported: false,
        explorerUrl,
      };
    }
    return {
      short: `Chain ${evmChainId}`,
      full: wagmiChain ? `${wagmiChain.name} (${evmChainId})` : `Chain ${evmChainId}`,
      unsupported: true,
      explorerUrl,
    };
  }, [evmConnected, evmChainId, evmAddress, wagmiConfig.chains]);

  // Injected-provider detection. wagmi always lists its generic injected
  // connector, even where no provider exists (mobile Safari) — treating
  // that as "a wallet is available" produced a dead Connect button and
  // hid the deep-link fallback (owner report 2026-12-17). Detection is
  // provider-based: window.ethereum presence, refreshed on EIP-6963
  // announcements (wallet browsers inject late) and on demand.
  const [hasInjectedProvider, setHasInjectedProvider] = useState(false);
  const refreshEvmDetected = useCallback(() => {
    if (typeof window === 'undefined') return;
    setHasInjectedProvider(!!(window as unknown as { ethereum?: unknown }).ethereum);
  }, []);

  useEffect(() => {
    refreshEvmDetected();
    const onAnnounce = () => refreshEvmDetected();
    window.addEventListener('eip6963:announceProvider', onAnnounce);
    // Some wallet browsers inject after load; poll briefly.
    const t1 = window.setTimeout(refreshEvmDetected, 600);
    const t2 = window.setTimeout(refreshEvmDetected, 1800);
    return () => {
      window.removeEventListener('eip6963:announceProvider', onAnnounce);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [refreshEvmDetected]);

  const connectorOptions = useMemo<EvmConnectorOption[]>(() => {
    // Named EIP-6963 wallets are real detections. The generic injected
    // connector counts only when a provider actually exists, and is a
    // duplicate of a named wallet when one was discovered.
    const named = connectors.filter((c) => c.id !== 'injected' && c.id !== 'walletConnect');
    const generic = connectors.find((c) => c.id === 'injected');
    const list = named.length > 0 ? named : generic && hasInjectedProvider ? [generic] : [];
    const seen = new Set<string>();
    return list
      .filter((c) => {
        const key = Array.isArray(c.rdns) ? c.rdns[0] : c.rdns ?? c.id;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((c) => ({
        id: c.id,
        name: c.id === 'injected' ? 'Browser wallet' : c.name,
        icon: c.icon,
        injected: c.id === 'injected' || !!c.rdns,
      }));
  }, [connectors, hasInjectedProvider]);

  const connectWithConnector = useCallback(
    (connectorId: string) => {
      const connector = connectors.find((c) => c.id === connectorId);
      if (!connector) {
        setEvmError({ code: 'no-wallet' });
        return;
      }
      setEvmError(null);
      setEvmConnectTimedOut(false);
      setEvmAttempting(true);
      window.clearTimeout(connectTimer.current);
      // A wallet that never answers must surface an error, not spin forever.
      connectTimer.current = window.setTimeout(() => {
        resetConnect();
        disconnectEvm();
        setEvmAttempting(false);
        setEvmConnectTimedOut(true);
        setEvmError({ code: 'generic', detail: 'Wallet did not respond' });
      }, 20000);
      wagmiConnect(
        { connector },
        {
          onError: (e) => {
            window.clearTimeout(connectTimer.current);
            setEvmAttempting(false);
            setEvmError(classifyError(e));
          },
          onSuccess: () => {
            window.clearTimeout(connectTimer.current);
            setEvmAttempting(false);
            setEvmConnectTimedOut(false);
            setEvmError(null);
          },
        },
      );
    },
    [connectors, disconnectEvm, resetConnect, wagmiConnect],
  );

  const connectEvm = useCallback(() => {
    setEvmError(null);
    setEvmAttempting(true);
    // Direct-connect fallback target: a detected injected wallet
    // (connectorOptions only lists real detections). Never the
    // WalletConnect connector — with an unreachable relay it would pend
    // forever instead of failing into the error state.
    const fallback = connectorOptions[0];
    if (!hasProjectId) {
      // Placeholder mode: no WalletConnect relay — connect injected
      // wallets directly (the modal lists them per wallet).
      if (fallback) connectWithConnector(fallback.id);
      else setEvmError({ code: 'no-wallet' });
      return;
    }
    const runFallback = () => {
      if (fallback) connectWithConnector(fallback.id);
      else setEvmError({ code: 'no-wallet' });
    };
    try {
      // Lazy modal: resolves false when the wallet UI stack could not
      // load — fall back to the injected wallet instead of a dead tap.
      void openEvmWalletModal().then((opened) => {
        if (!opened) runFallback();
      });
      // Watchdog: if the Reown modal never actually renders (project
      // config unreachable — AppKit leaves an empty, transparent host
      // element), connect the injected wallet directly instead of
      // leaving the user on a dead button. A rendered modal has visible
      // shadow content; the empty host does not.
      const modalRendered = () => {
        const modalEl = document.querySelector('w3m-modal');
        return (
          !!modalEl &&
          Number(getComputedStyle(modalEl).opacity) > 0.5 &&
          (modalEl.shadowRoot?.innerHTML.length ?? 0) > 100
        );
      };
      window.setTimeout(() => {
        if (!modalRendered()) {
          runFallback();
          return;
        }
        // Modal is up: clear the attempting state when it closes again
        // without a connection (user dismissed it).
        const started = Date.now();
        const poll = window.setInterval(() => {
          if (!modalRendered() || Date.now() - started > 120000) {
            window.clearInterval(poll);
            setEvmAttempting(false);
          }
        }, 1000);
      }, 3500);
    } catch {
      runFallback();
    }
  }, [connectWithConnector, connectorOptions]);

  const switchNetwork = useCallback(
    (chainId: number) => {
      if (!evmConnected || chainId === evmChainId) return;
      setEvmError(null);
      switchChain(
        { chainId },
        {
          onError: (e) => setEvmError(classifyError(e, 'switch-failed')),
          onSuccess: () => setEvmError(null),
        },
      );
    },
    [evmChainId, evmConnected, switchChain],
  );

  // ---- TON (lazy) ----
  const [tonAddress, setTonAddress] = useState<string | null>(null);
  const [tonAppName, setTonAppName] = useState<string | null>(null);
  const [tonConnecting, setTonConnecting] = useState(false);
  const [tonError, setTonError] = useState<WalletError | null>(null);
  const tonMod = useRef<typeof import('../Swap/tonWallet') | null>(null);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    let unsubModal: (() => void) | undefined;
    let alive = true;
    import('../Swap/tonWallet')
      .then((m) => {
        if (!alive) return;
        tonMod.current = m;
        unsub = m.onTonWalletChange((a) => {
          setTonAddress(a);
          setTonAppName(a ? m.tonWalletAppName() : null);
          if (a) {
            setTonConnecting(false);
            setTonError(null);
          }
        });
        unsubModal = m.onTonModalStateChange((opened) => {
          if (!opened) setTonConnecting(false);
        });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      unsub?.();
      unsubModal?.();
    };
  }, []);

  const connectTon = useCallback(() => {
    setTonError(null);
    setTonConnecting(true);
    const run = async () => {
      const m = tonMod.current ?? (await import('../Swap/tonWallet'));
      tonMod.current = m;
      await m.connectTonWallet();
    };
    run().catch((e) => {
      setTonConnecting(false);
      setTonError(classifyError(e));
    });
  }, []);

  const disconnectTon = useCallback(() => {
    setTonError(null);
    const run = async () => {
      const m = tonMod.current ?? (await import('../Swap/tonWallet'));
      await m.disconnectTonWallet();
    };
    void run().catch(() => undefined);
  }, []);

  // ---- Solana (lazy) ----
  const [solAddress, setSolAddress] = useState<string | null>(null);
  const [solKind, setSolKind] = useState<'phantom' | 'solflare' | null>(null);
  const [solConnecting, setSolConnecting] = useState(false);
  const [solError, setSolError] = useState<WalletError | null>(null);
  const [solDetected, setSolDetected] = useState<{ phantom: boolean; solflare: boolean }>({
    phantom: false,
    solflare: false,
  });

  const refreshDetected = useCallback(() => setSolDetected(detectSolanaWallets()), []);

  useEffect(() => {
    refreshDetected();
    let unsub: (() => void) | undefined;
    let alive = true;
    import('../Swap/solanaWallet')
      .then(async (m) => {
        if (!alive) return;
        unsub = m.onSolanaWalletChange((s) => {
          setSolAddress(s.address);
          setSolKind(s.kind);
          if (s.address) setSolError(null);
        });
        // Silent trusted restore (Phantom only) after a reload.
        await m.restoreSolanaWallet().catch(() => null);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      unsub?.();
    };
  }, [refreshDetected]);

  const connectSolana = useCallback((kind: 'phantom' | 'solflare') => {
    setSolError(null);
    setSolConnecting(true);
    const run = async () => {
      const m = await import('../Swap/solanaWallet');
      await m.connectSolanaWallet(kind);
    };
    run()
      .catch((e) => setSolError(classifyError(e)))
      .finally(() => setSolConnecting(false));
  }, []);

  const disconnectSolana = useCallback(() => {
    setSolError(null);
    const run = async () => {
      const m = await import('../Swap/solanaWallet');
      await m.disconnectSolanaWallet();
    };
    void run().catch(() => undefined);
  }, []);

  // ---- Display family (header tag) ----
  const [displayFamily, setDisplayFamilyState] = useState<WalletFamily>('evm');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FAMILY_KEY);
      if (saved === 'evm' || saved === 'ton' || saved === 'solana') setDisplayFamilyState(saved);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const setDisplayFamily = useCallback((f: WalletFamily) => {
    setDisplayFamilyState(f);
    try {
      window.localStorage.setItem(FAMILY_KEY, f);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (evmConnected) {
      window.clearTimeout(connectTimer.current);
      setEvmAttempting(false);
      setEvmConnectTimedOut(false);
    }
  }, [evmConnected]);

  // Follow the family the user just connected.
  const prevConnected = useRef({ evm: false, ton: false, solana: false });
  useEffect(() => {
    const now = { evm: evmConnected, ton: !!tonAddress, solana: !!solAddress };
    (Object.keys(now) as WalletFamily[]).forEach((f) => {
      if (now[f] && !prevConnected.current[f]) setDisplayFamily(f);
    });
    prevConnected.current = now;
  }, [evmConnected, tonAddress, solAddress, setDisplayFamily]);

  const connectedMap = useMemo(
    () => ({ evm: evmConnected, ton: !!tonAddress, solana: !!solAddress }),
    [evmConnected, tonAddress, solAddress],
  );

  const effectiveFamily: WalletFamily = connectedMap[displayFamily]
    ? displayFamily
    : (FAMILY_ORDER.find((f) => connectedMap[f]) ?? displayFamily);

  const displayAddress =
    effectiveFamily === 'evm' ? evmAddress : effectiveFamily === 'ton' ? tonAddress : solAddress;

  const displayNetwork =
    effectiveFamily === 'evm'
      ? evmNetwork.short
      : effectiveFamily === 'ton'
        ? tonAddress
          ? 'TON'
          : null
        : solAddress
          ? 'Solana'
          : null;

  const connectedList = useMemo<ConnectedWalletInfo[]>(() => {
    const list: ConnectedWalletInfo[] = [];
    if (evmConnected && evmAddress) {
      list.push({
        family: 'evm',
        address: evmAddress,
        networkLabel: evmNetwork.short ?? 'EVM',
        networkFull: evmNetwork.full ?? 'EVM',
        explorerUrl: evmNetwork.explorerUrl,
      });
    }
    if (tonAddress) {
      list.push({
        family: 'ton',
        address: tonAddress,
        networkLabel: 'TON',
        networkFull: 'TON',
        explorerUrl: CHAINS.ton.explorerAddress(tonAddress),
      });
    }
    if (solAddress) {
      list.push({
        family: 'solana',
        address: solAddress,
        networkLabel: 'Solana',
        networkFull: 'Solana',
        explorerUrl: CHAINS.solana.explorerAddress(solAddress),
      });
    }
    return list;
  }, [evmAddress, evmConnected, evmNetwork, solAddress, tonAddress]);

  const disconnectAll = useCallback(() => {
    if (evmConnected) disconnectEvm();
    if (tonAddress) disconnectTon();
    if (solAddress) disconnectSolana();
  }, [disconnectEvm, disconnectSolana, disconnectTon, evmConnected, solAddress, tonAddress]);

  return {
    evm: {
      address: evmAddress,
      connected: evmConnected,
      chainId: evmChainId,
      networkName: evmNetwork.short,
      networkFullName: evmNetwork.full,
      unsupported: evmNetwork.unsupported,
      connectorName: evmConnected ? account.connector?.name ?? null : null,
      explorerUrl: evmNetwork.explorerUrl,
      connecting: (evmAttempting || evmConnectPending) && !evmConnectTimedOut,
      switching,
      switchingTo: switching ? switchVars?.chainId ?? null : null,
      hasWalletConnect: hasProjectId,
      connectors: connectorOptions,
      hasInjectedProvider,
      refreshDetected: refreshEvmDetected,
      error: evmError,
      connect: connectEvm,
      connectWithConnector,
      disconnect: () => {
        setEvmError(null);
        disconnectEvm();
      },
      switchNetwork,
      clearError: () => setEvmError(null),
    },
    ton: {
      address: tonAddress,
      connected: !!tonAddress,
      connecting: tonConnecting,
      appName: tonAppName,
      explorerUrl: tonAddress ? CHAINS.ton.explorerAddress(tonAddress) : null,
      error: tonError,
      connect: connectTon,
      disconnect: disconnectTon,
      clearError: () => setTonError(null),
    },
    solana: {
      address: solAddress,
      connected: !!solAddress,
      connecting: solConnecting,
      kind: solKind,
      explorerUrl: solAddress ? CHAINS.solana.explorerAddress(solAddress) : null,
      detected: solDetected,
      error: solError,
      connect: connectSolana,
      disconnect: disconnectSolana,
      refreshDetected,
      clearError: () => setSolError(null),
    },
    displayFamily,
    setDisplayFamily,
    effectiveFamily,
    displayNetwork,
    displayAddress,
    anyConnected: connectedList.length > 0,
    connectedCount: connectedList.length,
    connectedList,
    disconnectAll,
  };
}
