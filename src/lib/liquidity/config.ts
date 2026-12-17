// Liquidity deployment config — PancakeSwap V2 (EVM) + STON.fi v2 (TON).
//
// Availability was verified on-chain on 2026-12-16 (scripts/sim-liquidity.mjs):
// for every enabled EVM chain, router.factory() == factory, router.WETH() ==
// the chain's wrapped native, and factory.getPair(WETH, USDT|USDC) returns a
// pair with non-zero reserves. Chains without a PancakeSwap V2 deployment
// (Polygon, Optimism, Avalanche) stay disabled and render a truthful
// "not available on this network yet" state.
import type { ChainKey } from '@/lib/swap/types';

/**
 * Sarraff platform fee on liquidity operations, in basis points.
 * Liquidity provision is free on Sarraff: users pay only network gas and the
 * pool's own swap fee mechanics (which accrue to LPs, not to Sarraff).
 */
export const SARRAFF_LIQUIDITY_FEE_BPS = 0;

/** PancakeSwap V2 pool swap fee (0.25%), shared by LPs pro-rata. */
export const PANCAKE_V2_POOL_FEE_BPS = 25;

export interface EvmLiquidityChain {
  chain: ChainKey;
  available: boolean;
  /** PancakeSwap V2 factory (verified on-chain). */
  factory?: string;
  /** PancakeSwap V2 router (verified on-chain). */
  router?: string;
  /** Wrapped native token (router.WETH()). */
  wrappedNative?: string;
  /** Public RPCs for reads (writes go through the connected wallet). */
  rpcUrls: string[];
  /** Verification evidence note (2026-12-16 sim). */
  verifiedNote?: string;
}

export const EVM_LIQUIDITY: Partial<Record<ChainKey, EvmLiquidityChain>> = {
  bnb: {
    chain: 'bnb',
    available: true,
    factory: '0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73',
    router: '0x10ED43C718714eb63d5aA57B78B54704E256024E',
    wrappedNative: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
    rpcUrls: ['https://bsc-rpc.publicnode.com', 'https://bsc-dataseed.binance.org'],
    verifiedNote: 'router.factory() match; KRNT/WBNB pair live (28,448 KRNT / 0.943 WBNB at verification).',
  },
  ethereum: {
    chain: 'ethereum',
    available: true,
    factory: '0x1097053Fd2ea711dad45caCcc45EfF7548fCB362',
    router: '0xEfF92A263d31888d860bD50809A8D171709b7b1c',
    wrappedNative: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    rpcUrls: ['https://ethereum-rpc.publicnode.com', 'https://1rpc.io/eth', 'https://eth.drpc.org'],
    verifiedNote: 'router.factory()/WETH() match; WETH/USDT pair live (84.1 ETH / 113,854 USDT at verification).',
  },
  arbitrum: {
    chain: 'arbitrum',
    available: true,
    factory: '0x02a84c1b3BBD7401a5f7fa98a384EBC70bB5749E',
    router: '0x8cFe327CEc66d1C090Dd72bd0FF11d690C33a2Eb',
    wrappedNative: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1',
    rpcUrls: ['https://arbitrum-one-rpc.publicnode.com', 'https://arb1.arbitrum.io/rpc'],
    verifiedNote: 'router.factory()/WETH() match; WETH/USDT pair live (0.276 ETH / 372 USDT at verification).',
  },
  base: {
    chain: 'base',
    available: true,
    factory: '0x02a84c1b3BBD7401a5f7fa98a384EBC70bB5749E',
    router: '0x8cFe327CEc66d1C090Dd72bd0FF11d690C33a2Eb',
    wrappedNative: '0x4200000000000000000000000000000000000006',
    rpcUrls: ['https://base-rpc.publicnode.com', 'https://mainnet.base.org'],
    verifiedNote: 'router.factory()/WETH() match; WETH/USDC pair live (0.215 ETH / 290 USDC at verification); no WETH/USDT pair yet.',
  },
  polygon: { chain: 'polygon', available: false, rpcUrls: [] },
  optimism: { chain: 'optimism', available: false, rpcUrls: [] },
  avalanche: { chain: 'avalanche', available: false, rpcUrls: [] },
};

/** Chains offered in the liquidity chain selector, in display order. */
export const LIQUIDITY_CHAINS: ChainKey[] = [
  'bnb',
  'ethereum',
  'arbitrum',
  'base',
  'polygon',
  'optimism',
  'avalanche',
  'ton',
  'solana',
];

export function evmLiquidity(chain: ChainKey): EvmLiquidityChain | undefined {
  return EVM_LIQUIDITY[chain];
}

// ---------------------------------------------------------------------------
// TON / STON.fi v2
// ---------------------------------------------------------------------------

export const STON_API_BASE = 'https://api.ston.fi/v1';

/** pTON master (STON.fi proxy TON), from the STON.fi routers API. */
export const PTON_MASTER = 'EQBnGWMCf3-FZZq1W4IWcWiGAc3PHuZ0_H-7sad2oY00o83S';

/**
 * Address the STON.fi API uses for the native TON asset inside pool token
 * fields. SDK calls need PTON_MASTER instead; the UI maps both to "TON".
 */
export const STON_TON_ASSET = 'EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c';

/**
 * STON.fi v2 constant-product router with pool creation enabled (verified
 * 2026-12-16 via /v1/routers: major 2, minor 2, poolCreationEnabled=true).
 * Existing pools are served through their own router (pool.router_address);
 * this router is used only when a pair has no pool yet — the first provide
 * deploys the pool at its deterministic address.
 */
export const STON_CREATION_ROUTER = 'EQAQYbnb1EGK0Wb8mk3vEW4vbHTyv7cOcfJlPWQ87_6_qfzR';

/** TonClient endpoint for SDK read calls (jetton wallet resolution). */
export const TON_RPC_ENDPOINT = 'https://toncenter.com/api/v2/jsonRPC';

/** STON.fi LP jetton decimals. */
export const STON_LP_DECIMALS = 9;

// ---------------------------------------------------------------------------
// Shared
// ---------------------------------------------------------------------------

/** Slippage choices (bps), mirroring the swap card. */
export const SLIPPAGE_OPTIONS_BPS = [10, 50, 100, 300] as const;
export const DEFAULT_SLIPPAGE_BPS = 50;

/** Transaction deadline window (seconds) for router calls. */
export const TX_DEADLINE_SECONDS = 20 * 60;

export const RISK_ACK_KEY_PREFIX = 'sarraff-liq-risk-ack:';
export const USER_POOLS_KEY_PREFIX = 'sarraff-liq-pools:';
