// Swap widget — shared types.
// Wire shapes mirror the Worker API contract (sarraff-swap-api). The widget
// codes against exactly these shapes; anything the Worker adds later is
// ignored here, anything missing is treated as "unavailable", never faked.
// White-label note: brand values live in ./branding.ts, deployment choices
// (chains, token pins, default pairs) in ./config.ts — see docs/swap/.

export type Family = 'evm' | 'ton' | 'solana' | 'bitcoin' | 'tron';

/** UI-level chain key. Wire `chainId` is derived from this (see config.ts). */
export type ChainKey =
  | 'bnb'
  | 'ethereum'
  | 'polygon'
  | 'arbitrum'
  | 'base'
  | 'optimism'
  | 'avalanche'
  | 'ton'
  | 'solana'
  | 'bitcoin'
  | 'tron';

export interface ChainDef {
  key: ChainKey;
  family: Family;
  /** Disabled chains never appear in the selectors. */
  enabled: boolean;
  /**
   * Destination-only chains (Bitcoin, Tron): reachable as the buy side of a
   * cross-chain swap via Rango, with a manually entered recipient address.
   * They have no wallet stack here, so they can never be the sell side.
   */
  crossChainOnly: boolean;
  /**
   * Wire chainId sent to the Worker: EVM numeric id, TON -239, Solana
   * "mainnet-beta", Bitcoin 20000000000001 and Tron 728126428 (internal wire ids; the Worker maps them to Rango).
   */
  chainId: number | string;
  /** wagmi chain id (EVM only). */
  evmChainId?: number;
  name: string;
  shortName: string;
  nativeSymbol: string;
  nativeDecimals: number;
  /** Sentinel address representing the native asset in token lists / quotes. */
  nativeAddress: string;
  explorerTx: (hash: string) => string;
  explorerAddress: (addr: string) => string;
  /** Native-asset amount kept back by the Max button when no fee estimate exists. */
  gasReserveFallback: string;
}

export interface TokenInfo {
  /** Contract address / jetton master / mint. Native assets use the chain sentinel. */
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  logoURI?: string;
  chain: ChainKey;
  /** True for tokens imported by pasted address (not in the curated list). */
  imported?: boolean;
  /** True for configured pinned tokens (see config.ts PINNED_TOKENS). */
  pinned?: boolean;
}

export interface QuoteFee {
  bps: number;
  amount: string;
  token: string;
  usd: number | null;
  takenIn: 'buy' | 'sell';
}

export interface QuoteHop {
  dex: string;
  shareBps: number;
}

export interface NormalizedQuote {
  quoteId: string;
  provider: string;
  family: Family;
  chainId: number | string;
  toChainId?: number | string;
  sellToken: string;
  buyToken: string;
  sellAmount: string;
  buyAmount: string;
  buyAmountMin: string;
  priceImpactBps: number | null;
  fee: QuoteFee;
  networkFeeUsd: number | null;
  routeSummary: string;
  hops: QuoteHop[];
  expiresAt: number;
  feeBearing: boolean;
}

export interface QuoteResponse {
  best: NormalizedQuote | null;
  alternatives: NormalizedQuote[];
  errors: { provider: string; error: string }[];
}

export interface QuoteRequest {
  family: Family;
  chainId: number | string;
  fromChainId?: number | string;
  toChainId?: number | string;
  sellToken: string;
  buyToken: string;
  sellAmount: string;
  taker?: string;
  /**
   * Destination-chain recipient for cross-family swaps (e.g. EVM -> TON).
   * Extension beyond the base contract: Rango needs a toAddress on the
   * destination family; the Worker should forward it when present.
   */
  recipient?: string;
  slippageBps: number;
}

export type SwapTxResponse =
  | {
      kind: 'evm';
      to: string;
      data: string;
      value: string;
      gas?: string;
      approval?: { token: string; spender: string; amount: string };
    }
  | {
      kind: 'ton';
      messages: { address: string; amount: string; payload?: string }[];
      validUntil: number;
    }
  | {
      kind: 'solana';
      transaction: string; // base64 serialized transaction
      lastValidBlockHeight: number;
    };

export type SwapStatus =
  | 'idle'
  | 'quoting'
  | 'quoted'
  | 'no-route'
  | 'quote-error'
  | 'stale'
  | 'approving'
  | 'swapping'
  | 'success'
  | 'failed';

export interface SwapResult {
  txHash?: string;
  explorerUrl?: string;
  receivedText?: string;
}
