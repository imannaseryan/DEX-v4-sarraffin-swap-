import { CHAINS } from './chains';
import {
  BTC_NATIVE,
  EVM_NATIVE,
  PINNED_TOKENS,
  SOL_NATIVE,
  TON_NATIVE,
  TRX_NATIVE,
  WBNB_ADDRESS,
  isPinnedToken,
  pinnedTokenFor,
} from './config';
import type { ChainKey, TokenInfo } from './types';

// Curated fallback token lists. The Worker /tokens endpoint is the primary
// source; these lists render instantly and cover Worker outages so the
// selector is never empty. Configured pinned tokens (config.ts
// PINNED_TOKENS) lead their chain's list (spec §5.3).
// Addresses are the canonical mainnet contracts/mints.

function t(chain: ChainKey, address: string, symbol: string, name: string, decimals: number, extra?: Partial<TokenInfo>): TokenInfo {
  return { chain, address, symbol, name, decimals, ...extra };
}

/** Pinned-token entries for a chain, from config (empty when none pinned). */
function pinnedEntries(chain: ChainKey): TokenInfo[] {
  return PINNED_TOKENS.filter((p) => p.chain === chain).map((p) =>
    t(chain, p.address, p.symbol, p.name, p.decimals, { pinned: true, logoURI: p.logoURI }),
  );
}

export const FALLBACK_TOKENS: Record<ChainKey, TokenInfo[]> = {
  bnb: [
    ...pinnedEntries('bnb'),
    t('bnb', EVM_NATIVE, 'BNB', 'BNB Chain Native Token', 18),
    t('bnb', WBNB_ADDRESS, 'WBNB', 'Wrapped BNB', 18),
    t('bnb', '0x55d398326f99059fF775485246999027B3197955', 'USDT', 'Tether USD', 18),
    t('bnb', '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d', 'USDC', 'USD Coin', 18),
    t('bnb', '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56', 'BUSD', 'Binance USD', 18),
    t('bnb', '0x2170Ed0880ac9A755fd29B2688956BD959F933F8', 'ETH', 'Ethereum (pegged)', 18),
    t('bnb', '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c', 'BTCB', 'Bitcoin (pegged)', 18),
    t('bnb', '0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82', 'CAKE', 'PancakeSwap Token', 18),
    t('bnb', '0x1d2F0da169ceB9fE9e6B7c0B37B1B33952d81a8c', 'FDUSD', 'First Digital USD', 18),
  ],
  ethereum: [
    t('ethereum', EVM_NATIVE, 'ETH', 'Ether', 18),
    t('ethereum', '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', 'WETH', 'Wrapped Ether', 18),
    t('ethereum', '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', 'USDC', 'USD Coin', 6),
    t('ethereum', '0xdAC17F958D2ee523a2206206994597C13D831ec7', 'USDT', 'Tether USD', 6),
    t('ethereum', '0x6B175474E89094C44Da98b954EedeAC495271d0F', 'DAI', 'Dai Stablecoin', 18),
    t('ethereum', '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', 'WBTC', 'Wrapped BTC', 8),
    t('ethereum', '0x514910771AF9Ca656af840dff83E8264EcF986CA', 'LINK', 'Chainlink', 18),
    t('ethereum', '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984', 'UNI', 'Uniswap', 18),
  ],
  polygon: [
    t('polygon', EVM_NATIVE, 'POL', 'Polygon Ecosystem Token', 18),
    t('polygon', '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359', 'USDC', 'USD Coin', 6),
    t('polygon', '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', 'USDT', 'Tether USD', 6),
    t('polygon', '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619', 'WETH', 'Wrapped Ether', 18),
    t('polygon', '0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6', 'WBTC', 'Wrapped BTC', 8),
    t('polygon', '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063', 'DAI', 'Dai Stablecoin', 18),
  ],
  arbitrum: [
    t('arbitrum', EVM_NATIVE, 'ETH', 'Ether', 18),
    t('arbitrum', '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', 'USDC', 'USD Coin', 6),
    t('arbitrum', '0xFd086bc7CD5C481DCC9C85ebE478A1C0b69FCbb9', 'USDT', 'Tether USD', 6),
    t('arbitrum', '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', 'WETH', 'Wrapped Ether', 18),
    t('arbitrum', '0x912CE59144191C1204E64559FE8253a0e49E6548', 'ARB', 'Arbitrum', 18),
    t('arbitrum', '0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f', 'WBTC', 'Wrapped BTC', 8),
  ],
  base: [
    t('base', EVM_NATIVE, 'ETH', 'Ether', 18),
    t('base', '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', 'USDC', 'USD Coin', 6),
    t('base', '0x4200000000000000000000000000000000000006', 'WETH', 'Wrapped Ether', 18),
    t('base', '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb', 'DAI', 'Dai Stablecoin', 18),
    t('base', '0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf', 'cbBTC', 'Coinbase Wrapped BTC', 8),
  ],
  optimism: [
    t('optimism', EVM_NATIVE, 'ETH', 'Ether', 18),
    t('optimism', '0x0b2C639c533813f4Aa9D7837CAf62653d097FF85', 'USDC', 'USD Coin', 6),
    t('optimism', '0x94b008aA00579c1307B0EF2c499aD98a8ce58e58', 'USDT', 'Tether USD', 6),
    t('optimism', '0x4200000000000000000000000000000000000006', 'WETH', 'Wrapped Ether', 18),
    t('optimism', '0x4200000000000000000000000000000000000042', 'OP', 'Optimism', 18),
    t('optimism', '0x68f180fcCe6836688e9084f035847Ab657e7f943', 'WBTC', 'Wrapped BTC', 8),
  ],
  avalanche: [
    t('avalanche', EVM_NATIVE, 'AVAX', 'Avalanche', 18),
    t('avalanche', '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E', 'USDC', 'USD Coin', 6),
    t('avalanche', '0x9702230A8Ea53601f5cD2dc00fDBc13d4d4dA75', 'USDT', 'Tether USD', 6),
    t('avalanche', '0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7', 'WAVAX', 'Wrapped AVAX', 18),
    t('avalanche', '0x49D5c2BdFfcacC608BCF80455A4B582AAB5FaF3E', 'WETH.e', 'Wrapped Ether', 18),
  ],
  ton: [
    ...pinnedEntries('ton'),
    t('ton', TON_NATIVE, 'TON', 'Toncoin', 9),
    t('ton', 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs', 'USDT', 'Tether USD', 6),
    t('ton', 'EQB-MPwrd1G6WKNkLz_VnV6WqBDd142KMQv-g1O-8QUA3728', 'NOT', 'Notcoin', 9),
    t('ton', 'EQC98_qAmNEptUtPc7W6xdHh_ZHrBUFpw5Ft_IzNU20QAJav', 'STON', 'STON.fi', 9),
    t('ton', 'EQAvDfWFG0oYX19jwNDNBBL1rKNT9XfaGP9HyTb5nb2Eml6y', 'DOGS', 'Dogs', 9),
  ],
  solana: [
    t('solana', SOL_NATIVE, 'SOL', 'Solana', 9),
    t('solana', 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', 'USDC', 'USD Coin', 6),
    t('solana', 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', 'USDT', 'Tether USD', 6),
    t('solana', 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', 'JUP', 'Jupiter', 6),
    t('solana', 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', 'BONK', 'Bonk', 5),
    t('solana', 'mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So', 'mSOL', 'Marinade Staked SOL', 9),
  ],
  // Destination-only chains (cross-chain via Rango): the native asset plus
  // the chain's dominant stablecoin. No paste-import on these chains.
  bitcoin: [
    t('bitcoin', BTC_NATIVE, 'BTC', 'Bitcoin', 8),
  ],
  tron: [
    t('tron', TRX_NATIVE, 'TRX', 'Tron', 6),
    t('tron', 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', 'USDT', 'Tether USD (TRC-20)', 6),
    t('tron', 'TEkxiTehnzSmSe2XqrBj4w32RUN966rdz8', 'USDC', 'USD Coin (TRC-20)', 6),
  ],
};

export function fallbackToken(chain: ChainKey, address: string): TokenInfo {
  const found = FALLBACK_TOKENS[chain].find((x) => x.address.toLowerCase() === address.toLowerCase());
  if (found) return found;
  const def = CHAINS[chain];
  return {
    chain,
    address,
    symbol: address.slice(0, 6) + '…',
    name: address,
    decimals: def.nativeDecimals,
    imported: true,
  };
}

/** Shape-tolerant normalization of a Worker /tokens payload. */
export function normalizeTokenList(chain: ChainKey, payload: unknown): TokenInfo[] {
  const raw: unknown[] = Array.isArray(payload)
    ? payload
    : Array.isArray((payload as { tokens?: unknown[] })?.tokens)
      ? ((payload as { tokens: unknown[] }).tokens)
      : [];
  const out: TokenInfo[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const address = String(o.address ?? o.mint ?? o.jettonMaster ?? o.id ?? '');
    const symbol = String(o.symbol ?? '');
    if (!address || !symbol) continue;
    const key = address.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const decimals = typeof o.decimals === 'number' ? o.decimals : Number(o.decimals ?? CHAINS[chain].nativeDecimals);
    out.push({
      chain,
      address,
      symbol,
      name: String(o.name ?? symbol),
      decimals: Number.isFinite(decimals) ? decimals : CHAINS[chain].nativeDecimals,
      logoURI: pinnedTokenFor(chain)?.address.toLowerCase() === address.toLowerCase()
        ? pinnedTokenFor(chain)?.logoURI
        : typeof o.logoURI === 'string' ? o.logoURI : typeof o.logo === 'string' ? o.logo : undefined,
      pinned: o.pinned === true,
    });
  }
  // Configured pins always sort first, even if the Worker omits the flag.
  out.sort((a, b) => Number(isPinned(chain, b)) - Number(isPinned(chain, a)));
  return out;
}

function isPinned(chain: ChainKey, tok: TokenInfo): boolean {
  if (tok.pinned) return true;
  return isPinnedToken(chain, tok.address);
}

/** Merge Worker list with curated fallback (Worker wins; fallback fills gaps). */
export function mergeTokenLists(chain: ChainKey, workerList: TokenInfo[]): TokenInfo[] {
  if (!workerList.length) return FALLBACK_TOKENS[chain];
  const have = new Set(workerList.map((x) => x.address.toLowerCase()));
  const extra = FALLBACK_TOKENS[chain].filter((x) => !have.has(x.address.toLowerCase()));
  const merged = [...workerList, ...extra];
  merged.sort((a, b) => Number(isPinned(chain, b)) - Number(isPinned(chain, a)));
  return merged;
}

export function looksLikeAddress(chain: ChainKey, q: string): boolean {
  const s = q.trim();
  const fam = CHAINS[chain].family;
  if (fam === 'evm') return /^0x[0-9a-fA-F]{40}$/.test(s);
  if (fam === 'ton') return /^(EQ|UQ|kQ|0Q)[A-Za-z0-9_-]{46}$/.test(s) || /^0:[0-9a-fA-F]{64}$/.test(s);
  if (fam === 'solana') return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);
  // Destination-only chains (bitcoin/tron) offer no paste-import: their
  // token sets are the curated Rango destinations only.
  return false;
}
