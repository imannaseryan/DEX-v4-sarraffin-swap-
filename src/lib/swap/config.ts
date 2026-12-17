// Swap deployment config — everything a white-label buyer changes to make
// this widget theirs without touching component code:
//
//   - which chains are offered (enabled / crossChainOnly per chain)
//   - which tokens are pinned to the top of the token lists
//   - the default sell/buy pair per chain
//   - which tokens carry the "thin pool" warning note
//   - the fee percentages quoted in page copy (display only — the Worker
//     is the source of truth for actual fee bps on every quote)
//   - public RPC/API endpoints used for balances and metadata
//
// Brand presentation (names, URLs, colors) lives in ./branding.ts.
// Values below are the Sarraff deployment defaults.

import type { ChainDef, ChainKey } from './types';

// Native-asset sentinels (aggregator conventions):
// - EVM: 0xEeee…EEeE (0x / aggregator convention for the native coin)
// - TON: "native" (Worker maps to pTON/GRAM handling server-side)
// - Solana: wrapped SOL mint (Jupiter convention for native SOL)
// - Bitcoin: "bitcoin" (aggregator convention for native BTC)
// - Tron: T9yD…Wwb (aggregator convention for native TRX)
export const EVM_NATIVE = '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE';
export const TON_NATIVE = 'native';
export const SOL_NATIVE = 'So11111111111111111111111111111111111111112';
export const BTC_NATIVE = 'bitcoin';
export const TRX_NATIVE = 'T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb';

export const WBNB_ADDRESS = '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c';

// ---------------------------------------------------------------------------
// Chains
// ---------------------------------------------------------------------------

/**
 * The chain catalogue. Order here is the selector order.
 *
 * Bitcoin and Tron are crossChainOnly destinations: they appear only in the
 * destination (buy-side) selector, settle via Rango cross-chain routes, and
 * take a manually entered recipient address (no BTC/Tron wallet stack).
 * Their wire chainIds are the internal wire ids the Worker maps to Rango.
 */
export const SWAP_CHAINS: ChainDef[] = [
  {
    key: 'bnb', family: 'evm', enabled: true, crossChainOnly: false, chainId: 56, evmChainId: 56,
    name: 'BNB Chain', shortName: 'BNB', nativeSymbol: 'BNB', nativeDecimals: 18,
    nativeAddress: EVM_NATIVE,
    explorerTx: (h) => `https://bscscan.com/tx/${h}`,
    explorerAddress: (a) => `https://bscscan.com/address/${a}`,
    gasReserveFallback: '0.001',
  },
  {
    key: 'ethereum', family: 'evm', enabled: true, crossChainOnly: false, chainId: 1, evmChainId: 1,
    name: 'Ethereum', shortName: 'ETH', nativeSymbol: 'ETH', nativeDecimals: 18,
    nativeAddress: EVM_NATIVE,
    explorerTx: (h) => `https://etherscan.io/tx/${h}`,
    explorerAddress: (a) => `https://etherscan.io/address/${a}`,
    gasReserveFallback: '0.002',
  },
  {
    key: 'polygon', family: 'evm', enabled: true, crossChainOnly: false, chainId: 137, evmChainId: 137,
    name: 'Polygon', shortName: 'POL', nativeSymbol: 'POL', nativeDecimals: 18,
    nativeAddress: EVM_NATIVE,
    explorerTx: (h) => `https://polygonscan.com/tx/${h}`,
    explorerAddress: (a) => `https://polygonscan.com/address/${a}`,
    gasReserveFallback: '0.1',
  },
  {
    key: 'arbitrum', family: 'evm', enabled: true, crossChainOnly: false, chainId: 42161, evmChainId: 42161,
    name: 'Arbitrum', shortName: 'ARB', nativeSymbol: 'ETH', nativeDecimals: 18,
    nativeAddress: EVM_NATIVE,
    explorerTx: (h) => `https://arbiscan.io/tx/${h}`,
    explorerAddress: (a) => `https://arbiscan.io/address/${a}`,
    gasReserveFallback: '0.001',
  },
  {
    key: 'base', family: 'evm', enabled: true, crossChainOnly: false, chainId: 8453, evmChainId: 8453,
    name: 'Base', shortName: 'BASE', nativeSymbol: 'ETH', nativeDecimals: 18,
    nativeAddress: EVM_NATIVE,
    explorerTx: (h) => `https://basescan.org/tx/${h}`,
    explorerAddress: (a) => `https://basescan.org/address/${a}`,
    gasReserveFallback: '0.001',
  },
  {
    key: 'optimism', family: 'evm', enabled: true, crossChainOnly: false, chainId: 10, evmChainId: 10,
    name: 'Optimism', shortName: 'OP', nativeSymbol: 'ETH', nativeDecimals: 18,
    nativeAddress: EVM_NATIVE,
    explorerTx: (h) => `https://optimistic.etherscan.io/tx/${h}`,
    explorerAddress: (a) => `https://optimistic.etherscan.io/address/${a}`,
    gasReserveFallback: '0.001',
  },
  {
    key: 'avalanche', family: 'evm', enabled: true, crossChainOnly: false, chainId: 43114, evmChainId: 43114,
    name: 'Avalanche', shortName: 'AVAX', nativeSymbol: 'AVAX', nativeDecimals: 18,
    nativeAddress: EVM_NATIVE,
    explorerTx: (h) => `https://snowtrace.io/tx/${h}`,
    explorerAddress: (a) => `https://snowtrace.io/address/${a}`,
    gasReserveFallback: '0.02',
  },
  {
    key: 'ton', family: 'ton', enabled: true, crossChainOnly: false, chainId: -239,
    name: 'TON', shortName: 'TON', nativeSymbol: 'TON', nativeDecimals: 9,
    nativeAddress: TON_NATIVE,
    explorerTx: (h) => `https://tonviewer.com/transaction/${h}`,
    explorerAddress: (a) => `https://tonviewer.com/${a}`,
    gasReserveFallback: '0.1',
  },
  {
    key: 'solana', family: 'solana', enabled: true, crossChainOnly: false, chainId: 'mainnet-beta',
    name: 'Solana', shortName: 'SOL', nativeSymbol: 'SOL', nativeDecimals: 9,
    nativeAddress: SOL_NATIVE,
    explorerTx: (h) => `https://solscan.io/tx/${h}`,
    explorerAddress: (a) => `https://solscan.io/account/${a}`,
    gasReserveFallback: '0.005',
  },
  {
    key: 'bitcoin', family: 'bitcoin', enabled: true, crossChainOnly: true, chainId: 20000000000001,
    name: 'Bitcoin', shortName: 'BTC', nativeSymbol: 'BTC', nativeDecimals: 8,
    nativeAddress: BTC_NATIVE,
    explorerTx: (h) => `https://mempool.space/tx/${h}`,
    explorerAddress: (a) => `https://mempool.space/address/${a}`,
    gasReserveFallback: '0',
  },
  {
    key: 'tron', family: 'tron', enabled: true, crossChainOnly: true, chainId: 728126428,
    name: 'Tron', shortName: 'TRX', nativeSymbol: 'TRX', nativeDecimals: 6,
    nativeAddress: TRX_NATIVE,
    explorerTx: (h) => `https://tronscan.org/#/transaction/${h}`,
    explorerAddress: (a) => `https://tronscan.org/#/address/${a}`,
    gasReserveFallback: '0',
  },
];

/** Chain the widget opens on when no preset/initialChain is given. */
export const DEFAULT_SOURCE_CHAIN: ChainKey = 'bnb';

// ---------------------------------------------------------------------------
// Pinned tokens
// ---------------------------------------------------------------------------

export interface PinnedToken {
  chain: ChainKey;
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  logoURI?: string;
}

/**
 * Tokens pinned to the top of their chain's token list and referenced by
 * name in page copy ({pinnedSymbol}). Sarraff pins KRNT on BNB Chain and
 * TON; buyers replace these entries with their own token(s) — or empty the
 * list to pin nothing.
 */
export const PINNED_TOKENS: PinnedToken[] = [
  {
    chain: 'bnb',
    address: '0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B',
    symbol: 'KRNT',
    name: 'KARNET',
    decimals: 18,
    logoURI: '/tokens/krnt-v2.png',
  },
  {
    chain: 'ton',
    address: 'EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-',
    symbol: 'KRNT',
    name: 'KARNET (jetton)',
    decimals: 9,
    logoURI: '/tokens/krnt-v2.png',
  },
];

/** Symbol used for the pinned token in copy and pin badges (first pin). */
export const PINNED_TOKEN_SYMBOL: string = PINNED_TOKENS[0]?.symbol ?? '';

export function pinnedTokenFor(chain: ChainKey): PinnedToken | undefined {
  return PINNED_TOKENS.find((p) => p.chain === chain);
}

export function pinnedAddress(chain: ChainKey): string | undefined {
  return pinnedTokenFor(chain)?.address;
}

export function isPinnedToken(chain: ChainKey, address: string): boolean {
  const pin = pinnedTokenFor(chain);
  return !!pin && address.toLowerCase() === pin.address.toLowerCase();
}

// ---------------------------------------------------------------------------
// Default pairs
// ---------------------------------------------------------------------------

/**
 * Default sell/buy token addresses per chain (spec §5.3). Chains without an
 * entry fall back to native→native via defaultPair(). Destination-only
 * chains only use their `buy` side.
 */
export const DEFAULT_PAIRS: Partial<Record<ChainKey, { sell: string; buy: string }>> = {
  bnb: { sell: pinnedAddress('bnb') ?? WBNB_ADDRESS, buy: WBNB_ADDRESS },
  ethereum: { sell: EVM_NATIVE, buy: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' }, // ETH -> USDC
  polygon: { sell: EVM_NATIVE, buy: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359' }, // POL -> USDC
  arbitrum: { sell: EVM_NATIVE, buy: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' }, // ETH -> USDC
  base: { sell: EVM_NATIVE, buy: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' }, // ETH -> USDC
  optimism: { sell: EVM_NATIVE, buy: '0x0b2C639c533813f4Aa9D7837CAf62653d097FF85' }, // ETH -> USDC
  avalanche: { sell: EVM_NATIVE, buy: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E' }, // AVAX -> USDC
  ton: { sell: TON_NATIVE, buy: 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs' }, // TON -> USDT
  solana: { sell: SOL_NATIVE, buy: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' }, // SOL -> USDC
  bitcoin: { sell: BTC_NATIVE, buy: BTC_NATIVE },
  tron: { sell: TRX_NATIVE, buy: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t' }, // -> USDT (TRC-20)
};

// ---------------------------------------------------------------------------
// Thin-pool warnings
// ---------------------------------------------------------------------------

export interface ThinPoolNoteToken {
  chain: ChainKey;
  address: string;
}

/**
 * Tokens that show the "very thin pool — expect high impact" note (with a
 * link to branding.links.thinPoolInfoPath) whenever they are on either side
 * of the swap. Empty the list to disable the note.
 */
export const THIN_POOL_NOTE_TOKENS: ThinPoolNoteToken[] = (
  [{ chain: 'ton', address: pinnedAddress('ton') ?? '' }] as ThinPoolNoteToken[]
).filter((x) => x.address);

export function hasThinPoolNote(chain: ChainKey, address: string): boolean {
  return THIN_POOL_NOTE_TOKENS.some(
    (x) => x.chain === chain && x.address.toLowerCase() === address.toLowerCase(),
  );
}

// ---------------------------------------------------------------------------
// Fee display (copy only)
// ---------------------------------------------------------------------------

/**
 * Fee percentages quoted in the /swap page copy. Display only: the Worker
 * computes and returns the real fee bps on every quote, and the widget
 * discloses that returned value. Keep these in sync with the Worker config.
 */
export const FEE_DISPLAY = {
  /** Integrator fee on standard pairs, in bps (25 = 0.25%). */
  standardBps: 25,
  /** Integrator fee on pinned-token pairs, in bps (0 = free). */
  pinnedBps: 0,
} as const;

// ---------------------------------------------------------------------------
// Public endpoints (balances / metadata; env-overridable)
// ---------------------------------------------------------------------------

export const SWAP_ENDPOINTS = {
  /** Solana JSON-RPC. Override with NEXT_PUBLIC_SOLANA_RPC_URL. */
  solanaRpcDefault: 'https://api.mainnet-beta.solana.com',
  /** TON API base for balances/jetton metadata. Override with NEXT_PUBLIC_TON_API_URL. */
  tonApiDefault: 'https://tonapi.io/v2',
} as const;
