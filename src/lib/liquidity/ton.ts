// TON liquidity (STON.fi v2): pool discovery + positions via the STON.fi
// API, transaction construction via @ston-fi/sdk (RouterV2_1 / PoolV2_1),
// signing through TonConnect (sendTonSwap). Payload construction was
// validated offline in scripts/sim-liquidity.mjs (jetton-transfer opcode
// 0xf8a7ea5, PROVIDE_LP forward payload 0x37c096df, burn opcode 0x595f07bc).
//
// Pool creation: the v2 router deploys the pool at its deterministic
// address on the first provide-liquidity (verified: a never-used pair's
// pool address is uninitialized on-chain). Both sides are sent in one
// TonConnect transaction with bothPositive=true, so the second side mints
// the LP tokens; the entered ratio sets the initial price.
import { TON_NATIVE } from '@/lib/swap/config';
import { fallbackToken } from '@/lib/swap/tokens';
import type { TokenInfo } from '@/lib/swap/types';
import { PTON_MASTER, STON_API_BASE, STON_CREATION_ROUTER, STON_LP_DECIMALS, STON_TON_ASSET, TON_RPC_ENDPOINT } from './config';
import { applySlippage, shareBpsOf } from './math';
import type { LiqPhase, LiqResult, PoolState, Position } from './types';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function retry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let err: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      err = e;
      await sleep(1200 * (i + 1));
    }
  }
  throw err;
}

async function apiGet(path: string): Promise<unknown> {
  const res = await fetch(`${STON_API_BASE}${path}`);
  if (!res.ok) throw new Error(`STON.fi API ${res.status}`);
  return res.json();
}

function listOf(payload: unknown, key: string): Record<string, unknown>[] {
  if (Array.isArray(payload)) return payload as Record<string, unknown>[];
  const v = (payload as Record<string, unknown>)?.[key];
  return Array.isArray(v) ? (v as Record<string, unknown>[]) : [];
}

const str = (v: unknown): string => (typeof v === 'string' ? v : v === undefined || v === null ? '' : String(v));
const big = (v: unknown): bigint => {
  try {
    return BigInt(str(v) || '0');
  } catch {
    return 0n;
  }
};

// ---------------------------------------------------------------------------
// Routers
// ---------------------------------------------------------------------------

export interface StonRouterInfo {
  address: string;
  majorVersion: number;
  minorVersion: number;
  routerType: string;
  ptonMasterAddress: string;
  poolCreationEnabled: boolean;
  isLocked: boolean;
}

let routersCache: StonRouterInfo[] | null = null;

export async function fetchStonRouters(): Promise<StonRouterInfo[]> {
  if (routersCache) return routersCache;
  const payload = await apiGet('/routers');
  const list = listOf(payload, 'router_list');
  routersCache = list.map((r) => ({
    address: str(r.address),
    majorVersion: Number(r.major_version ?? r.majorVersion ?? 0),
    minorVersion: Number(r.minor_version ?? r.minorVersion ?? 0),
    routerType: str(r.router_type ?? r.routerType),
    ptonMasterAddress: str(r.pton_master_address ?? r.ptonMasterAddress) || PTON_MASTER,
    poolCreationEnabled: r.pool_creation_enabled === true || r.poolCreationEnabled === true,
    isLocked: r.is_locked === true || r.isLocked === true,
  }));
  return routersCache;
}

function isCpiV2(r: StonRouterInfo): boolean {
  return r.majorVersion === 2 && r.routerType.toLowerCase().includes('constant') && !r.isLocked;
}

async function creationRouter(): Promise<StonRouterInfo> {
  const routers = await fetchStonRouters();
  return (
    routers.find((r) => r.address === STON_CREATION_ROUTER) ??
    routers.find((r) => isCpiV2(r) && r.poolCreationEnabled) ??
    routers.find((r) => isCpiV2(r)) ??
    routers[0]
  );
}

// ---------------------------------------------------------------------------
// Pools
// ---------------------------------------------------------------------------

export interface StonPool {
  address: string;
  routerAddress: string;
  token0Address: string;
  token1Address: string;
  reserve0: bigint;
  reserve1: bigint;
  lpTotalSupply: bigint;
  lpFeeBps: number;
  deprecated: boolean;
  lpTotalSupplyUsd: number;
  lpBalance?: bigint;
}

function normalizePool(p: Record<string, unknown>): StonPool {
  return {
    address: str(p.address),
    routerAddress: str(p.router_address ?? p.routerAddress),
    token0Address: str(p.token0_address ?? p.token0Address),
    token1Address: str(p.token1_address ?? p.token1Address),
    reserve0: big(p.reserve0),
    reserve1: big(p.reserve1),
    lpTotalSupply: big(p.lp_total_supply ?? p.lpTotalSupply),
    lpFeeBps: Number(p.lp_fee ?? p.lpFee ?? 0),
    deprecated: p.deprecated === true,
    lpTotalSupplyUsd: Number(p.lp_total_supply_usd ?? p.lpTotalSupplyUsd ?? 0),
    lpBalance: p.lp_balance !== undefined || p.lpBalance !== undefined ? big(p.lp_balance ?? p.lpBalance) : undefined,
  };
}

/** Asset key for matching: native TON collapses to 'native'. */
function assetKey(address: string): string {
  if (address === TON_NATIVE || address === STON_TON_ASSET || address === PTON_MASTER) return 'native';
  return address;
}

/** Jetton master for SDK calls (native TON -> pTON master). */
function masterOf(token: TokenInfo): string {
  return token.address === TON_NATIVE ? PTON_MASTER : token.address;
}

export async function findStonPool(tokenA: TokenInfo, tokenB: TokenInfo): Promise<StonPool | null> {
  const a = masterOf(tokenA);
  const b = masterOf(tokenB);
  const [payload, routers] = await Promise.all([
    apiGet(`/pools/by_market/${encodeURIComponent(a)}/${encodeURIComponent(b)}`),
    fetchStonRouters(),
  ]);
  const pools = listOf(payload, 'pool_list').map(normalizePool);
  const cpiRouters = new Set(routers.filter(isCpiV2).map((r) => r.address));
  const candidates = pools.filter(
    (p) => !p.deprecated && cpiRouters.has(p.routerAddress) && p.reserve0 > 0n && p.reserve1 > 0n,
  );
  if (!candidates.length) return null;
  candidates.sort((x, y) => y.lpTotalSupplyUsd - x.lpTotalSupplyUsd || (y.lpTotalSupply > x.lpTotalSupply ? 1 : -1));
  return candidates[0];
}

export async function fetchTonPoolState(tokenA: TokenInfo, tokenB: TokenInfo): Promise<PoolState> {
  if (assetKey(tokenA.address) === assetKey(tokenB.address)) return { status: 'error', error: 'same-token' };
  try {
    const pool = await findStonPool(tokenA, tokenB);
    if (!pool) {
      const router = await creationRouter();
      return { status: 'new', routerAddress: router.address };
    }
    const aIs0 = assetKey(pool.token0Address) === assetKey(tokenA.address);
    return {
      status: 'exists',
      pair: pool.address,
      reserveA: aIs0 ? pool.reserve0 : pool.reserve1,
      reserveB: aIs0 ? pool.reserve1 : pool.reserve0,
      totalSupply: pool.lpTotalSupply,
      routerAddress: pool.routerAddress,
      lpFeeBps: pool.lpFeeBps,
    };
  } catch (e) {
    return { status: 'error', error: e instanceof Error ? e.message : 'api-error' };
  }
}

// ---------------------------------------------------------------------------
// Positions
// ---------------------------------------------------------------------------

async function displayTonToken(address: string): Promise<TokenInfo> {
  if (assetKey(address) === 'native') return fallbackToken('ton', TON_NATIVE);
  const known = fallbackToken('ton', address);
  if (!known.imported) return known;
  try {
    const m = await import('@/components/Swap/tonWallet');
    const meta = await m.fetchJettonMeta(address);
    if (meta) return { chain: 'ton', address, symbol: meta.symbol, name: meta.name, decimals: meta.decimals, imported: true };
  } catch {
    /* keep fallback */
  }
  return known;
}

export async function fetchTonPositions(owner: string): Promise<Position[]> {
  const payload = await apiGet(`/wallets/${encodeURIComponent(owner)}/pools`);
  const pools = listOf(payload, 'pool_list').map(normalizePool);
  const held = pools.filter((p) => (p.lpBalance ?? 0n) > 0n && p.lpTotalSupply > 0n && !p.deprecated);
  const positions: Position[] = [];
  for (const p of held) {
    const [tokenA, tokenB] = await Promise.all([displayTonToken(p.token0Address), displayTonToken(p.token1Address)]);
    const lp = p.lpBalance as bigint;
    positions.push({
      id: `ton:${p.address}`,
      chain: 'ton',
      pair: p.address,
      tokenA,
      tokenB,
      aWrappedNative: false,
      bWrappedNative: false,
      lpBalance: lp,
      lpDecimals: STON_LP_DECIMALS,
      reserveA: p.reserve0,
      reserveB: p.reserve1,
      totalSupply: p.lpTotalSupply,
      amountA: (lp * p.reserve0) / p.lpTotalSupply,
      amountB: (lp * p.reserve1) / p.lpTotalSupply,
      shareBps: shareBpsOf(lp, p.lpTotalSupply),
      routerAddress: p.routerAddress,
      lpFeeBps: p.lpFeeBps,
    });
  }
  return positions;
}

// ---------------------------------------------------------------------------
// Execution (SDK tx building + TonConnect send)
// ---------------------------------------------------------------------------

interface TonMessage {
  address: string;
  amount: string;
  payload?: string;
}

async function sdkContext(routerAddress: string) {
  const sdk = await import('@ston-fi/sdk');
  const routers = await fetchStonRouters();
  const info = routers.find((r) => r.address === routerAddress) ?? (await creationRouter());
  const client = new sdk.Client({ endpoint: TON_RPC_ENDPOINT });
  const router = client.open(
    sdk.routerFactory({
      address: info.address,
      majorVersion: info.majorVersion,
      minorVersion: info.minorVersion,
      routerType: info.routerType as never,
    }),
  );
  const { pTON: PtonCls, Pool: PoolCls } = sdk.dexFactory({
    majorVersion: info.majorVersion,
    minorVersion: info.minorVersion,
    routerType: info.routerType as never,
  });
  const proxyTon = new PtonCls(info.ptonMasterAddress || PTON_MASTER);
  return { client, router, proxyTon, PoolCls, info };
}

function toMessage(tx: { to: { toString(): string }; value: bigint; body: { toBoc(): Buffer } }): TonMessage {
  return {
    address: tx.to.toString(),
    amount: tx.value.toString(),
    payload: tx.body.toBoc().toString('base64'),
  };
}

export interface TonAddArgs {
  owner: string;
  tokenA: TokenInfo;
  tokenB: TokenInfo;
  amtA: bigint;
  amtB: bigint;
  estLp: bigint;
  slippageBps: number;
  pool: PoolState;
  onPhase: (phase: LiqPhase) => void;
}

export async function executeTonAdd(args: TonAddArgs): Promise<LiqResult> {
  const { owner, tokenA, tokenB, amtA, amtB, estLp, slippageBps, pool, onPhase } = args;
  const routerAddress = pool.routerAddress ?? (await creationRouter()).address;
  const { router, proxyTon } = await sdkContext(routerAddress);
  const minLpOut = estLp > 0n ? applySlippage(estLp, slippageBps) : 1n;

  onPhase('adding');
  const buildSide = async (token: TokenInfo, other: TokenInfo, amount: bigint): Promise<TonMessage> => {
    if (token.address === TON_NATIVE) {
      const tx = await retry(() =>
        router.getProvideLiquidityTonTxParams({
          userWalletAddress: owner,
          proxyTon,
          otherTokenAddress: masterOf(other),
          sendAmount: amount,
          minLpOut: minLpOut > 0n ? minLpOut : 1n,
        }),
      );
      return toMessage(tx as never);
    }
    const tx = await retry(() =>
      router.getProvideLiquidityJettonTxParams({
        userWalletAddress: owner,
        sendTokenAddress: masterOf(token),
        otherTokenAddress: masterOf(other),
        sendAmount: amount,
        minLpOut: minLpOut > 0n ? minLpOut : 1n,
      }),
    );
    return toMessage(tx as never);
  };

  const messages = [await buildSide(tokenA, tokenB, amtA), await buildSide(tokenB, tokenA, amtB)];
  const tonWallet = await import('@/components/Swap/tonWallet');
  const validUntil = Math.floor(Date.now() / 1000) + 600;
  const { hash } = await tonWallet.sendTonSwap(messages, validUntil);
  return {
    hash,
    explorerUrl: hash ? `https://tonviewer.com/transaction/${hash}` : undefined,
    pair: pool.pair,
  };
}

export interface TonRemoveArgs {
  owner: string;
  position: Position;
  lpAmount: bigint;
  onPhase: (phase: LiqPhase) => void;
}

export async function executeTonRemove(args: TonRemoveArgs): Promise<LiqResult> {
  const { owner, position, lpAmount, onPhase } = args;
  const routerAddress = position.routerAddress ?? (await creationRouter()).address;
  const { client, PoolCls } = await sdkContext(routerAddress);
  // dexFactory's return is a union across DEX versions; narrow to the v2
  // burn surface (v2_2 pools extend the v2_1 implementation).
  const pool = client.open(new PoolCls(position.pair)) as unknown as {
    getBurnTxParams(params: {
      amount: bigint;
      userWalletAddress: string;
      responseAddress?: string;
    }): Promise<{ to: { toString(): string }; value: bigint; body: { toBoc(): Buffer } }>;
  };
  onPhase('removing');
  const tx = await retry(() => pool.getBurnTxParams({ amount: lpAmount, userWalletAddress: owner, responseAddress: owner }));
  const tonWallet = await import('@/components/Swap/tonWallet');
  const validUntil = Math.floor(Date.now() / 1000) + 600;
  const { hash } = await tonWallet.sendTonSwap([toMessage(tx as never)], validUntil);
  return {
    hash,
    explorerUrl: hash ? `https://tonviewer.com/transaction/${hash}` : undefined,
    pair: position.pair,
  };
}

/** Total TON (nanotons) a provide will spend: deposit side + SDK gas. */
export function estimateTonGasNeeded(hasTonSide: boolean, tonAmount: bigint): bigint {
  // SDK gas constants (v2.1): provideLpJetton 0.3 TON per jetton side,
  // provideLpTon forward gas 0.31 TON on top of the TON amount.
  const jettonSides = hasTonSide ? 1n : 2n;
  return tonAmount + jettonSides * 300_000_000n + (hasTonSide ? 310_000_000n : 0n);
}
