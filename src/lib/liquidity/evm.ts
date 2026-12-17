// EVM liquidity (PancakeSwap V2): pool reads via viem public clients,
// writes through the connected wagmi wallet (exact-amount approvals via
// ensureEvmApproval, same as the swap engine). Add/remove/create paths were
// exercised against BSC with state-override eth_calls in
// scripts/sim-liquidity.mjs.
import { createPublicClient, fallback, http, type PublicClient } from 'viem';
import { arbitrum, base, bsc, mainnet } from 'viem/chains';
import { waitForTransactionReceipt, writeContract } from '@wagmi/core';
import { config } from '@/config';
import { ensureEvmApproval } from '@/components/Swap/evmWallet';
import { CHAINS } from '@/lib/swap/chains';
import { EVM_NATIVE } from '@/lib/swap/config';
import { FALLBACK_TOKENS, fallbackToken } from '@/lib/swap/tokens';
import type { ChainKey, TokenInfo } from '@/lib/swap/types';
import { FACTORY_ABI, PAIR_ABI, ROUTER_ABI } from './abis';
import { RISK_ACK_KEY_PREFIX, TX_DEADLINE_SECONDS, USER_POOLS_KEY_PREFIX, evmLiquidity } from './config';
import { shareBpsOf } from './math';
import type { LiqPhase, LiqResult, PoolState, Position } from './types';

const ZERO = '0x0000000000000000000000000000000000000000';

const VIEM_CHAINS = { bnb: bsc, ethereum: mainnet, arbitrum, base } as const;

const clients = new Map<ChainKey, PublicClient>();

export function publicClient(chain: ChainKey): PublicClient {
  const hit = clients.get(chain);
  if (hit) return hit;
  const def = evmLiquidity(chain);
  const viemChain = VIEM_CHAINS[chain as keyof typeof VIEM_CHAINS];
  const c = createPublicClient({
    chain: viemChain,
    transport: fallback((def?.rpcUrls ?? []).map((u) => http(u))),
  }) as unknown as PublicClient;
  clients.set(chain, c);
  return c;
}

const lower = (a: string) => a.toLowerCase();

/** Map a UI token to its pool-side address (native sentinel -> wrapped). */
export function poolSideAddress(chain: ChainKey, token: TokenInfo): { address: string; isNative: boolean } {
  const def = evmLiquidity(chain);
  if (lower(token.address) === lower(EVM_NATIVE) && def?.wrappedNative) {
    return { address: def.wrappedNative, isNative: true };
  }
  return { address: token.address, isNative: false };
}

export async function fetchPoolState(chain: ChainKey, tokenA: TokenInfo, tokenB: TokenInfo): Promise<PoolState> {
  const def = evmLiquidity(chain);
  if (!def?.available || !def.factory) return { status: 'unavailable' };
  const a = poolSideAddress(chain, tokenA).address;
  const b = poolSideAddress(chain, tokenB).address;
  if (lower(a) === lower(b)) return { status: 'error', error: 'same-token' };
  const c = publicClient(chain);
  try {
    const pair = (await c.readContract({
      address: def.factory as `0x${string}`,
      abi: FACTORY_ABI,
      functionName: 'getPair',
      args: [a as `0x${string}`, b as `0x${string}`],
    })) as string;
    if (lower(pair) === ZERO) return { status: 'new' };
    const [token0, reserves, totalSupply] = await Promise.all([
      c.readContract({ address: pair as `0x${string}`, abi: PAIR_ABI, functionName: 'token0' }) as Promise<string>,
      c.readContract({ address: pair as `0x${string}`, abi: PAIR_ABI, functionName: 'getReserves' }) as Promise<readonly [bigint, bigint, number]>,
      c.readContract({ address: pair as `0x${string}`, abi: PAIR_ABI, functionName: 'totalSupply' }) as Promise<bigint>,
    ]);
    const aIs0 = lower(token0) === lower(a);
    const reserveA = aIs0 ? reserves[0] : reserves[1];
    const reserveB = aIs0 ? reserves[1] : reserves[0];
    if (reserveA <= 0n || reserveB <= 0n || totalSupply <= 0n) {
      return { status: 'new', pair, reserveA: 0n, reserveB: 0n, totalSupply: 0n };
    }
    return { status: 'exists', pair, reserveA, reserveB, totalSupply };
  } catch (e) {
    return { status: 'error', error: e instanceof Error ? e.message : 'rpc-error' };
  }
}

/** Native + ERC20 balances for the given tokens. Keyed by UI token address. */
export async function fetchEvmBalances(
  chain: ChainKey,
  owner: string,
  tokens: TokenInfo[],
): Promise<Map<string, bigint>> {
  const out = new Map<string, bigint>();
  const c = publicClient(chain);
  const erc20s = tokens.filter((t) => lower(t.address) !== lower(EVM_NATIVE));
  const natives = tokens.filter((t) => lower(t.address) === lower(EVM_NATIVE));
  if (natives.length) {
    try {
      const bal = await c.getBalance({ address: owner as `0x${string}` });
      for (const t of natives) out.set(t.address, bal);
    } catch {
      /* best effort */
    }
  }
  if (erc20s.length) {
    try {
      const results = await c.multicall({
        contracts: erc20s.map((t) => ({
          address: t.address as `0x${string}`,
          abi: PAIR_ABI,
          functionName: 'balanceOf' as const,
          args: [owner as `0x${string}`],
        })),
        allowFailure: true,
      });
      results.forEach((r, i) => {
        if (r.status === 'success') out.set(erc20s[i].address, r.result as bigint);
      });
    } catch {
      /* best effort */
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Positions discovery: curated pairs (swap token config) + pools the user
// added to (localStorage). LP balanceOf reads via multicall.
// ---------------------------------------------------------------------------

export function loadUserPools(chain: ChainKey): string[] {
  try {
    const raw = window.localStorage.getItem(USER_POOLS_KEY_PREFIX + chain);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveUserPool(chain: ChainKey, pair: string): void {
  try {
    const list = loadUserPools(chain);
    if (!list.some((p) => lower(p) === lower(pair))) {
      list.push(pair);
      window.localStorage.setItem(USER_POOLS_KEY_PREFIX + chain, JSON.stringify(list.slice(-50)));
    }
  } catch {
    /* storage unavailable */
  }
}

function curatedPairAddresses(chain: ChainKey): { a: string; b: string }[] {
  const def = evmLiquidity(chain);
  if (!def?.wrappedNative) return [];
  const addrs = new Set<string>();
  for (const t of FALLBACK_TOKENS[chain]) {
    addrs.add(lower(t.address) === lower(EVM_NATIVE) ? def.wrappedNative : t.address);
  }
  const list = [...addrs];
  const pairs: { a: string; b: string }[] = [];
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) pairs.push({ a: list[i], b: list[j] });
  }
  return pairs;
}

function displayToken(chain: ChainKey, address: string): { token: TokenInfo; wrappedNative: boolean } {
  const def = evmLiquidity(chain);
  if (def?.wrappedNative && lower(address) === lower(def.wrappedNative)) {
    const native = FALLBACK_TOKENS[chain].find((t) => lower(t.address) === lower(EVM_NATIVE));
    if (native) return { token: native, wrappedNative: true };
  }
  return { token: fallbackToken(chain, address), wrappedNative: false };
}

export async function fetchEvmPositions(chain: ChainKey, owner: string): Promise<Position[]> {
  const def = evmLiquidity(chain);
  if (!def?.available || !def.factory) return [];
  const c = publicClient(chain);
  const curated = curatedPairAddresses(chain);

  const pairResults = await c.multicall({
    contracts: curated.map((p) => ({
      address: def.factory as `0x${string}`,
      abi: FACTORY_ABI,
      functionName: 'getPair' as const,
      args: [p.a as `0x${string}`, p.b as `0x${string}`],
    })),
    allowFailure: true,
  });
  const pairSet = new Set<string>();
  for (const r of pairResults) {
    if (r.status === 'success') {
      const pair = r.result as string;
      if (lower(pair) !== ZERO) pairSet.add(pair);
    }
  }
  for (const p of loadUserPools(chain)) pairSet.add(p);
  const pairs = [...pairSet];
  if (!pairs.length) return [];

  const balResults = await c.multicall({
    contracts: pairs.map((pair) => ({
      address: pair as `0x${string}`,
      abi: PAIR_ABI,
      functionName: 'balanceOf' as const,
      args: [owner as `0x${string}`],
    })),
    allowFailure: true,
  });
  const held = pairs.filter((_, i) => balResults[i].status === 'success' && (balResults[i].result as bigint) > 0n);
  if (!held.length) return [];

  const detailCalls = held.flatMap((pair) => [
    { address: pair as `0x${string}`, abi: PAIR_ABI, functionName: 'token0' as const },
    { address: pair as `0x${string}`, abi: PAIR_ABI, functionName: 'token1' as const },
    { address: pair as `0x${string}`, abi: PAIR_ABI, functionName: 'getReserves' as const },
    { address: pair as `0x${string}`, abi: PAIR_ABI, functionName: 'totalSupply' as const },
  ]);
  const details = await c.multicall({ contracts: detailCalls, allowFailure: true });

  const positions: Position[] = [];
  held.forEach((pair, i) => {
    const balIdx = pairs.indexOf(pair);
    const lpBalance = balResults[balIdx].result as bigint;
    const t0 = details[i * 4];
    const t1 = details[i * 4 + 1];
    const res = details[i * 4 + 2];
    const ts = details[i * 4 + 3];
    if (t0.status !== 'success' || t1.status !== 'success' || res.status !== 'success' || ts.status !== 'success') return;
    const totalSupply = ts.result as bigint;
    if (totalSupply <= 0n) return;
    const [r0, r1] = res.result as readonly [bigint, bigint, number];
    const a = displayToken(chain, t0.result as string);
    const b = displayToken(chain, t1.result as string);
    positions.push({
      id: `${chain}:${lower(pair)}`,
      chain,
      pair,
      tokenA: a.token,
      tokenB: b.token,
      aWrappedNative: a.wrappedNative,
      bWrappedNative: b.wrappedNative,
      lpBalance,
      lpDecimals: 18,
      reserveA: r0,
      reserveB: r1,
      totalSupply,
      amountA: (lpBalance * r0) / totalSupply,
      amountB: (lpBalance * r1) / totalSupply,
      shareBps: shareBpsOf(lpBalance, totalSupply),
    });
  });
  return positions;
}

// ---------------------------------------------------------------------------
// Execution
// ---------------------------------------------------------------------------

function deadline(): bigint {
  return BigInt(Math.floor(Date.now() / 1000) + TX_DEADLINE_SECONDS);
}

export interface ExecuteAddArgs {
  chain: ChainKey;
  owner: string;
  tokenA: TokenInfo;
  tokenB: TokenInfo;
  amtA: bigint;
  amtB: bigint;
  minA: bigint;
  minB: bigint;
  pool: PoolState;
  onPhase: (phase: LiqPhase, tokenSymbol?: string) => void;
}

export async function executeEvmAdd(args: ExecuteAddArgs): Promise<LiqResult> {
  const { chain, owner, tokenA, tokenB, amtA, amtB, minA, minB, pool, onPhase } = args;
  const def = evmLiquidity(chain);
  const chainDef = CHAINS[chain];
  if (!def?.factory || !def.router || !chainDef.evmChainId) throw new Error('Liquidity unavailable on this network');
  const chainId = chainDef.evmChainId;
  const sideA = poolSideAddress(chain, tokenA);
  const sideB = poolSideAddress(chain, tokenB);
  const c = publicClient(chain);

  // 1) Create the pair first when it does not exist yet.
  let pair = pool.pair;
  if (pool.status === 'new' && !pair) {
    onPhase('creating');
    const hash = await writeContract(config, {
      chainId,
      address: def.factory as `0x${string}`,
      abi: FACTORY_ABI,
      functionName: 'createPair',
      args: [sideA.address as `0x${string}`, sideB.address as `0x${string}`],
    });
    const receipt = await waitForTransactionReceipt(config, { chainId, hash });
    if (receipt.status !== 'success') throw new Error('Pool creation transaction reverted');
    pair = (await c.readContract({
      address: def.factory as `0x${string}`,
      abi: FACTORY_ABI,
      functionName: 'getPair',
      args: [sideA.address as `0x${string}`, sideB.address as `0x${string}`],
    })) as string;
  }

  // 2) Exact-amount approvals for the ERC20 sides.
  if (!sideA.isNative) {
    await ensureEvmApproval(chainId, { token: sideA.address, spender: def.router, amount: amtA.toString() }, () => onPhase('approving', tokenA.symbol));
  }
  if (!sideB.isNative) {
    await ensureEvmApproval(chainId, { token: sideB.address, spender: def.router, amount: amtB.toString() }, () => onPhase('approving', tokenB.symbol));
  }

  // 3) Add liquidity (native side goes through addLiquidityETH).
  onPhase('adding');
  let hash: string;
  if (sideA.isNative || sideB.isNative) {
    const nativeIsA = sideA.isNative;
    hash = await writeContract(config, {
      chainId,
      address: def.router as `0x${string}`,
      abi: ROUTER_ABI,
      functionName: 'addLiquidityETH',
      args: [
        (nativeIsA ? sideB.address : sideA.address) as `0x${string}`,
        nativeIsA ? amtB : amtA,
        nativeIsA ? minB : minA,
        nativeIsA ? minA : minB,
        owner as `0x${string}`,
        deadline(),
      ],
      value: nativeIsA ? amtA : amtB,
    });
  } else {
    hash = await writeContract(config, {
      chainId,
      address: def.router as `0x${string}`,
      abi: ROUTER_ABI,
      functionName: 'addLiquidity',
      args: [
        sideA.address as `0x${string}`,
        sideB.address as `0x${string}`,
        amtA,
        amtB,
        minA,
        minB,
        owner as `0x${string}`,
        deadline(),
      ],
    });
  }
  onPhase('confirming');
  const receipt = await waitForTransactionReceipt(config, { chainId, hash: hash as `0x${string}` });
  if (receipt.status !== 'success') throw new Error('Add liquidity transaction reverted');
  if (!pair) {
    pair = (await c.readContract({
      address: def.factory as `0x${string}`,
      abi: FACTORY_ABI,
      functionName: 'getPair',
      args: [sideA.address as `0x${string}`, sideB.address as `0x${string}`],
    })) as string;
  }
  if (pair && lower(pair) !== ZERO) saveUserPool(chain, pair);
  return { hash, explorerUrl: chainDef.explorerTx(hash), pair };
}

export interface ExecuteRemoveArgs {
  chain: ChainKey;
  owner: string;
  position: Position;
  liquidity: bigint;
  minA: bigint;
  minB: bigint;
  onPhase: (phase: LiqPhase, tokenSymbol?: string) => void;
}

export async function executeEvmRemove(args: ExecuteRemoveArgs): Promise<LiqResult> {
  const { chain, owner, position, liquidity, minA, minB, onPhase } = args;
  const def = evmLiquidity(chain);
  const chainDef = CHAINS[chain];
  if (!def?.router || !def.wrappedNative || !chainDef.evmChainId) throw new Error('Liquidity unavailable on this network');
  const chainId = chainDef.evmChainId;

  // LP approval (exact amount).
  await ensureEvmApproval(chainId, { token: position.pair, spender: def.router, amount: liquidity.toString() }, () => onPhase('approving', 'LP'));

  onPhase('removing');
  let hash: string;
  if (position.aWrappedNative || position.bWrappedNative) {
    const nativeIsA = position.aWrappedNative;
    hash = await writeContract(config, {
      chainId,
      address: def.router as `0x${string}`,
      abi: ROUTER_ABI,
      functionName: 'removeLiquidityETH',
      args: [
        (nativeIsA ? position.tokenB.address : position.tokenA.address) as `0x${string}`,
        liquidity,
        nativeIsA ? minB : minA,
        nativeIsA ? minA : minB,
        owner as `0x${string}`,
        deadline(),
      ],
    });
  } else {
    hash = await writeContract(config, {
      chainId,
      address: def.router as `0x${string}`,
      abi: ROUTER_ABI,
      functionName: 'removeLiquidity',
      args: [
        position.tokenA.address as `0x${string}`,
        position.tokenB.address as `0x${string}`,
        liquidity,
        minA,
        minB,
        owner as `0x${string}`,
        deadline(),
      ],
    });
  }
  onPhase('confirming');
  const receipt = await waitForTransactionReceipt(config, { chainId, hash: hash as `0x${string}` });
  if (receipt.status !== 'success') throw new Error('Remove liquidity transaction reverted');
  return { hash, explorerUrl: chainDef.explorerTx(hash), pair: position.pair };
}

// ---------------------------------------------------------------------------
// Risk acknowledgement (per wallet)
// ---------------------------------------------------------------------------

export function hasRiskAck(address: string): boolean {
  try {
    return window.localStorage.getItem(RISK_ACK_KEY_PREFIX + lower(address)) === '1';
  } catch {
    return false;
  }
}

export function setRiskAck(address: string): void {
  try {
    window.localStorage.setItem(RISK_ACK_KEY_PREFIX + lower(address), '1');
  } catch {
    /* ignore */
  }
}
