import { SWAP_BRAND } from './branding';
import { CHAINS } from './chains';
import { mergeTokenLists, normalizeTokenList } from './tokens';
import type { ChainKey, NormalizedQuote, QuoteRequest, QuoteResponse, SwapTxResponse, TokenInfo } from './types';

// Worker base URL. NEXT_PUBLIC_SWAP_API_URL overrides at build time; the
// fallback default is deployment config (branding.ts), not code.
export const SWAP_API_URL = (
  process.env.NEXT_PUBLIC_SWAP_API_URL || SWAP_BRAND.deployment.swapApiUrlDefault
).replace(/\/+$/, '');

export class SwapApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function fetchJson(path: string, init?: RequestInit, timeoutMs = 15000): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${SWAP_API_URL}${path}`, {
      ...init,
      signal: ctrl.signal,
      headers: { 'content-type': 'application/json', ...(init?.headers || {}) },
    });
    const text = await res.text();
    let body: unknown = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = null;
    }
    if (!res.ok) {
      const msg =
        (body as { error?: string } | null)?.error ||
        (body as { message?: string } | null)?.message ||
        `Swap API error (${res.status})`;
      throw new SwapApiError(msg, res.status);
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeQuote(raw: unknown): NormalizedQuote | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (!o.quoteId || o.buyAmount === undefined || o.sellAmount === undefined) return null;
  const fee = (o.fee || {}) as Record<string, unknown>;
  return {
    quoteId: String(o.quoteId),
    provider: String(o.provider ?? 'unknown'),
    family: (o.family as NormalizedQuote['family']) ?? 'evm',
    chainId: (o.chainId as number | string) ?? '',
    toChainId: o.toChainId as number | string | undefined,
    sellToken: String(o.sellToken ?? ''),
    buyToken: String(o.buyToken ?? ''),
    sellAmount: String(o.sellAmount),
    buyAmount: String(o.buyAmount),
    buyAmountMin: String(o.buyAmountMin ?? o.buyAmount),
    priceImpactBps: typeof o.priceImpactBps === 'number' ? o.priceImpactBps : null,
    fee: {
      bps: typeof fee.bps === 'number' ? fee.bps : 0,
      amount: String(fee.amount ?? '0'),
      token: String(fee.token ?? ''),
      usd: typeof fee.usd === 'number' ? fee.usd : null,
      takenIn: fee.takenIn === 'sell' ? 'sell' : 'buy',
    },
    networkFeeUsd: typeof o.networkFeeUsd === 'number' ? o.networkFeeUsd : null,
    routeSummary: String(o.routeSummary ?? ''),
    hops: Array.isArray(o.hops)
      ? (o.hops as Record<string, unknown>[]).map((h) => ({
          dex: String(h.dex ?? ''),
          shareBps: typeof h.shareBps === 'number' ? h.shareBps : 0,
        }))
      : [],
    expiresAt: typeof o.expiresAt === 'number' ? o.expiresAt : Date.now() + 15000,
    feeBearing: o.feeBearing !== false,
  };
}

export async function fetchQuote(req: QuoteRequest): Promise<QuoteResponse> {
  const body = (await fetchJson('/quote', { method: 'POST', body: JSON.stringify(req) })) as Record<string, unknown>;
  const best = normalizeQuote(body?.best);
  const alternatives = Array.isArray(body?.alternatives)
    ? (body.alternatives as unknown[]).map(normalizeQuote).filter((q): q is NormalizedQuote => !!q)
    : [];
  const errors = Array.isArray(body?.errors)
    ? (body.errors as Record<string, unknown>[]).map((e) => ({
        provider: String(e.provider ?? 'provider'),
        error: String(e.error ?? 'unavailable'),
      }))
    : [];
  return { best, alternatives, errors };
}

export async function fetchSwapTx(quoteId: string, recipient?: string, taker?: string): Promise<SwapTxResponse> {
  // `recipient` is forwarded for cross-chain swaps whose destination has no
  // connected wallet (Bitcoin/Tron destinations, or a destination-family
  // wallet) so the Worker builds the transaction for the same receiver the
  // quote was priced with. `taker` is the connected source wallet: sent
  // explicitly so a quote fetched just before connecting (which carries no
  // taker) still builds instead of failing with taker_required.
  const payload = {
    quoteId,
    ...(taker ? { taker } : {}),
    ...(recipient ? { recipient } : {}),
  };
  const body = (await fetchJson('/swap-tx', { method: 'POST', body: JSON.stringify(payload) })) as Record<string, unknown>;
  if (!body || typeof body !== 'object' || !body.kind) {
    throw new SwapApiError('Malformed swap transaction response', 502);
  }
  if (body.kind === 'evm') {
    // Shape-validate everything the wallet will be asked to sign: a
    // malformed or hostile API response must fail here, not in the
    // wallet prompt. (Approvals stay exact-amount in evmWallet.)
    const EVM_ADDR = /^0x[0-9a-fA-F]{40}$/;
    const HEX_DATA = /^0x([0-9a-fA-F]{2})*$/;
    // Providers emit amounts as decimal strings or 0x-hex (PancakeSwap
    // sends value "0x0"); accept both, normalize to decimal. Anything
    // else is malformed and rejected.
    const parseAmount = (raw: unknown): string | null => {
      const s = String(raw ?? '');
      if (!/^(0x[0-9a-fA-F]{1,64}|\d{1,78})$/.test(s)) return null;
      try {
        return BigInt(s).toString();
      } catch {
        return null;
      }
    };
    const to = String(body.to ?? '');
    const data = String(body.data ?? '0x');
    const value = parseAmount(body.value ?? '0');
    const gas = body.gas !== undefined ? parseAmount(body.gas) : undefined;
    if (!EVM_ADDR.test(to) || !HEX_DATA.test(data) || value === null || gas === null) {
      throw new SwapApiError('Malformed EVM swap transaction', 502);
    }
    const approval = body.approval as Record<string, unknown> | undefined;
    let parsedApproval: { token: string; spender: string; amount: string } | undefined;
    if (approval) {
      const token = String(approval.token ?? '');
      const spender = String(approval.spender ?? '');
      const amount = parseAmount(approval.amount ?? '0');
      if (!EVM_ADDR.test(token) || !EVM_ADDR.test(spender) || amount === null || BigInt(amount) <= 0n) {
        throw new SwapApiError('Malformed token approval in swap transaction', 502);
      }
      parsedApproval = { token, spender, amount };
    }
    return {
      kind: 'evm',
      to,
      data,
      value,
      gas: gas ?? undefined,
      approval: parsedApproval,
    };
  }
  if (body.kind === 'ton') {
    const TON_ADDR = /^(-?\d+:[0-9a-fA-F]{64}|[A-Za-z0-9_-]{48})$/;
    const messages = Array.isArray(body.messages)
      ? (body.messages as Record<string, unknown>[]).map((m) => ({
          address: String(m.address ?? ''),
          amount: String(m.amount ?? '0'),
          payload: m.payload !== undefined ? String(m.payload) : undefined,
        }))
      : [];
    if (
      messages.length === 0 ||
      messages.some((m) => !TON_ADDR.test(m.address) || !/^\d{1,30}$/.test(m.amount))
    ) {
      throw new SwapApiError('Malformed TON swap transaction', 502);
    }
    return { kind: 'ton', messages, validUntil: typeof body.validUntil === 'number' ? body.validUntil : Math.floor(Date.now() / 1000) + 300 };
  }
  if (body.kind === 'solana') {
    return {
      kind: 'solana',
      transaction: String(body.transaction ?? ''),
      lastValidBlockHeight: typeof body.lastValidBlockHeight === 'number' ? body.lastValidBlockHeight : 0,
    };
  }
  throw new SwapApiError(`Unsupported swap transaction kind: ${String(body.kind)}`, 502);
}

const tokenCache = new Map<ChainKey, { at: number; list: TokenInfo[] }>();

export async function fetchTokens(chain: ChainKey): Promise<TokenInfo[]> {
  const cached = tokenCache.get(chain);
  if (cached && Date.now() - cached.at < 5 * 60 * 1000) return cached.list;
  const def = CHAINS[chain];
  try {
    const payload = await fetchJson(`/tokens?family=${def.family}&chainId=${encodeURIComponent(String(def.chainId))}`, { method: 'GET' }, 10000);
    const list = mergeTokenLists(chain, normalizeTokenList(chain, payload));
    tokenCache.set(chain, { at: Date.now(), list });
    return list;
  } catch {
    // Selector must never be empty: curated fallback covers Worker outages.
    return mergeTokenLists(chain, []);
  }
}

const priceCache = new Map<string, { at: number; usd: number | null }>();

export async function fetchPriceUsd(chain: ChainKey, tokenAddress: string): Promise<number | null> {
  const key = `${chain}:${tokenAddress.toLowerCase()}`;
  const cached = priceCache.get(key);
  if (cached && Date.now() - cached.at < 30000) return cached.usd;
  const def = CHAINS[chain];
  try {
    const payload = (await fetchJson(
      `/price?chainId=${encodeURIComponent(String(def.chainId))}&token=${encodeURIComponent(tokenAddress)}`,
      { method: 'GET' },
      8000,
    )) as Record<string, unknown>;
    const usd =
      typeof payload?.usd === 'number' ? payload.usd
      : typeof payload?.price === 'number' ? payload.price
      : typeof payload?.priceUsd === 'number' ? payload.priceUsd
      : null;
    priceCache.set(key, { at: Date.now(), usd });
    return usd;
  } catch {
    priceCache.set(key, { at: Date.now(), usd: null });
    return null;
  }
}

export async function fetchHealth(): Promise<boolean> {
  try {
    await fetchJson('/health', { method: 'GET' }, 6000);
    return true;
  } catch {
    return false;
  }
}
