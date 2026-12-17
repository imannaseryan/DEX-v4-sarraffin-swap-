import type { ChainKey, TokenInfo } from '@/lib/swap/types';

export type PoolStatus = 'loading' | 'exists' | 'new' | 'unavailable' | 'error';

/** Pool state aligned to the user's selected token order (A/B). */
export interface PoolState {
  status: PoolStatus;
  /** Pool/pair address when known (EVM pair, TON pool). */
  pair?: string;
  reserveA?: bigint;
  reserveB?: bigint;
  totalSupply?: bigint;
  /** TON: STON.fi router serving this pool. */
  routerAddress?: string;
  /** TON: pool LP fee in bps (from STON.fi API). */
  lpFeeBps?: number;
  error?: string;
}

export interface AddQuote {
  /** Amounts the router will actually use (optimal side of the pair). */
  optA: bigint;
  optB: bigint;
  /** Slippage-protected minimums passed to the router. */
  minA: bigint;
  minB: bigint;
  /** Estimated LP tokens minted (naive reserves math; protocol-fee mints can add a little). */
  estLp: bigint;
  /** Pool share after deposit, in bps (display). */
  shareBps: number;
  valid: boolean;
}

export interface Position {
  id: string;
  chain: ChainKey;
  /** EVM pair address / TON pool address (LP jetton minter). */
  pair: string;
  tokenA: TokenInfo;
  tokenB: TokenInfo;
  /** True when the display token is the native coin backed by its wrapped form in the pool. */
  aWrappedNative: boolean;
  bWrappedNative: boolean;
  lpBalance: bigint;
  lpDecimals: number;
  reserveA: bigint;
  reserveB: bigint;
  totalSupply: bigint;
  amountA: bigint;
  amountB: bigint;
  shareBps: number;
  routerAddress?: string;
  lpFeeBps?: number;
}

export type LiqPhase =
  | 'idle'
  | 'creating'
  | 'approving'
  | 'adding'
  | 'removing'
  | 'confirming'
  | 'success'
  | 'failed';

export interface LiqResult {
  hash?: string;
  explorerUrl?: string;
  pair?: string;
}
