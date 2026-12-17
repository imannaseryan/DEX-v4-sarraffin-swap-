// Constant-product liquidity math (PancakeSwap V2 / STON.fi CPI pools).
// All amounts are bigint base units; no floats touch the money math.

export function sqrtBig(n: bigint): bigint {
  if (n <= 0n) return 0n;
  let x = n;
  let y = (x + 1n) / 2n;
  while (y < x) {
    x = y;
    y = (x + n / x) / 2n;
  }
  return x;
}

/** amount * (1 - bps/10000), floored. */
export function applySlippage(amount: bigint, bps: number): bigint {
  if (amount <= 0n) return 0n;
  return (amount * BigInt(10000 - bps)) / 10000n;
}

/** Pool share in bps for display (float ok here — display only). */
export function shareBpsOf(lp: bigint, totalSupplyAfter: bigint): number {
  if (totalSupplyAfter <= 0n) return 0;
  return Number((lp * 1000000n) / totalSupplyAfter) / 100;
}

export interface QuoteAddInput {
  reserveA: bigint;
  reserveB: bigint;
  totalSupply: bigint;
  amtA: bigint;
  amtB: bigint;
  slippageBps: number;
  isNew: boolean;
  /** Minimum liquidity locked on first mint (PancakeSwap V2: 1000). */
  minimumLiquidity?: bigint;
}

/**
 * Optimal deposit amounts + expected LP for a two-sided deposit.
 * Existing pool: the limiting side sets the ratio (router behavior).
 * New pool: the entered amounts set the initial price; LP = sqrt(a*b) - min.
 */
export function quoteAdd(input: QuoteAddInput): {
  optA: bigint;
  optB: bigint;
  minA: bigint;
  minB: bigint;
  estLp: bigint;
  shareBps: number;
  valid: boolean;
} {
  const { reserveA, reserveB, totalSupply, amtA, amtB, slippageBps, isNew } = input;
  const minLiq = input.minimumLiquidity ?? 1000n;
  if (amtA <= 0n || amtB <= 0n) {
    return { optA: 0n, optB: 0n, minA: 0n, minB: 0n, estLp: 0n, shareBps: 0, valid: false };
  }
  if (isNew || reserveA <= 0n || reserveB <= 0n || totalSupply <= 0n) {
    const estLp = sqrtBig(amtA * amtB) - minLiq;
    if (estLp <= 0n) {
      return { optA: amtA, optB: amtB, minA: 0n, minB: 0n, estLp: 0n, shareBps: 0, valid: false };
    }
    return {
      optA: amtA,
      optB: amtB,
      minA: applySlippage(amtA, slippageBps),
      minB: applySlippage(amtB, slippageBps),
      estLp,
      shareBps: shareBpsOf(estLp, estLp + minLiq),
      valid: true,
    };
  }
  const bOptimal = (amtA * reserveB) / reserveA;
  let optA: bigint;
  let optB: bigint;
  if (bOptimal <= amtB) {
    optA = amtA;
    optB = bOptimal;
  } else {
    optA = (amtB * reserveA) / reserveB;
    optB = amtB;
  }
  if (optA <= 0n || optB <= 0n) {
    return { optA, optB, minA: 0n, minB: 0n, estLp: 0n, shareBps: 0, valid: false };
  }
  const lpA = (optA * totalSupply) / reserveA;
  const lpB = (optB * totalSupply) / reserveB;
  const estLp = lpA < lpB ? lpA : lpB;
  return {
    optA,
    optB,
    minA: applySlippage(optA, slippageBps),
    minB: applySlippage(optB, slippageBps),
    estLp,
    shareBps: shareBpsOf(estLp, totalSupply + estLp),
    valid: estLp > 0n,
  };
}

/** The other side's amount that matches `amount` at the pool ratio. */
export function matchAmount(amount: bigint, reserveFrom: bigint, reserveTo: bigint): bigint {
  if (amount <= 0n || reserveFrom <= 0n) return 0n;
  return (amount * reserveTo) / reserveFrom;
}

export interface RemoveQuote {
  liquidity: bigint;
  amountA: bigint;
  amountB: bigint;
  minA: bigint;
  minB: bigint;
}

export function quoteRemove(input: {
  lpBalance: bigint;
  percent: number; // 1..100
  reserveA: bigint;
  reserveB: bigint;
  totalSupply: bigint;
  slippageBps: number;
}): RemoveQuote {
  const { lpBalance, percent, reserveA, reserveB, totalSupply, slippageBps } = input;
  const liquidity = percent >= 100 ? lpBalance : (lpBalance * BigInt(Math.round(percent * 100))) / 10000n;
  if (liquidity <= 0n || totalSupply <= 0n) {
    return { liquidity: 0n, amountA: 0n, amountB: 0n, minA: 0n, minB: 0n };
  }
  const amountA = (liquidity * reserveA) / totalSupply;
  const amountB = (liquidity * reserveB) / totalSupply;
  return {
    liquidity,
    amountA,
    amountB,
    minA: applySlippage(amountA, slippageBps),
    minB: applySlippage(amountB, slippageBps),
  };
}
