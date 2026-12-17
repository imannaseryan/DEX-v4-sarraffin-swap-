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

export async function fetchSwapTx(quoteId: string, recipient?: string): Promise<SwapTxResponse> {
  // `recipient` is forwarded for cross-chain swaps whose destination has no
  // connected wallet (Bitcoin/Tron destinations, or a destination-family
  // wallet) so the Worker builds the transaction for the same receiver the
  // quote was priced with.
  const payload = recipient ? { quoteId, recipient } : { quoteId };
  const body = (await fetchJson('/swap-tx', { method: 'POST', body: JSON.stringify(payload) })) as Record<string, unknown>;
  if (!body || typeof body !== 'object' || !body.kind) {
    throw new SwapApiError('Malformed swap transaction response', 502);
  }
  if (body.kind === 'evm') {
    const approval = body.approval as Record<string, unknown> | undefined;
    return {
      kind: 'evm',
      to: String(body.to ?? ''),
      data: String(body.data ?? '0x'),
      value: String(body.value ?? '0'),
      gas: body.gas !== undefined ? String(body.gas) : undefined,
      approval: approval
        ? { token: String(approval.token ?? ''), spender: String(approval.spender ?? ''), amount: String(approval.amount ?? '0') }
        : undefined,
    };
  }
  if (body.kind === 'ton') {
    const messages = Array.isArray(body.messages)
      ? (body.messages as Record<string, unknown>[]).map((m) => ({
          address: String(m.address ?? ''),
          amount: String(m.amount ?? '0'),
          payload: m.payload !== undefined ? String(m.payload) : undefined,
        }))
      : [];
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
