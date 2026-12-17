// Self-hosted token icons (public/tokens/). Every listed token renders
// from Sarraff's own origin with an absolute root path, so icons survive
// client-side navigation between localized/nested routes (relative srcs
// resolve against the current route and 404 — owner report 2026-12-17).
// Wrapped/pegged variants share their underlying asset's icon. Tokens
// without a self-hosted icon fall back to their logoURI (when absolute),
// then to a generated initial-letter avatar in TokenIcon.
const ICON_BY_SYMBOL: Record<string, string> = {
  KRNT: '/tokens/krnt-v2.png',
  BNB: '/tokens/bnb.png',
  WBNB: '/tokens/bnb.png',
  USDT: '/tokens/usdt.png',
  USDC: '/tokens/usdc.png',
  BUSD: '/tokens/busd.png',
  FDUSD: '/tokens/fdusd.png',
  DAI: '/tokens/dai.png',
  ETH: '/tokens/eth.png',
  WETH: '/tokens/eth.png',
  'WETH.E': '/tokens/eth.png',
  BTC: '/tokens/btc.png',
  WBTC: '/tokens/btc.png',
  BTCB: '/tokens/btc.png',
  CBBTC: '/tokens/btc.png',
  CAKE: '/tokens/cake.png',
  LINK: '/tokens/link.png',
  UNI: '/tokens/uni.png',
  POL: '/tokens/pol.png',
  ARB: '/tokens/arb.png',
  OP: '/tokens/op.png',
  AVAX: '/tokens/avax.png',
  WAVAX: '/tokens/avax.png',
  SOL: '/tokens/sol.png',
  JUP: '/tokens/jup.png',
  BONK: '/tokens/bonk.png',
  MSOL: '/tokens/msol.png',
  TON: '/tokens/ton.png',
  NOT: '/tokens/not.png',
  STON: '/tokens/ston.svg',
  DOGS: '/tokens/dogs.png',
  TRX: '/tokens/trx.png',
};

/**
 * Icon URL for a token: self-hosted icon first, then the token's own
 * logoURI when it is absolute (http(s) or root-relative). Relative
 * logoURIs are rejected — they break after client navigation.
 */
export function tokenIconUrl(symbol: string, logoURI?: string): string | null {
  const local = ICON_BY_SYMBOL[symbol.toUpperCase()];
  if (local) return local;
  if (logoURI && (/^https?:\/\//i.test(logoURI) || logoURI.startsWith('/'))) return logoURI;
  return null;
}

/** Deterministic avatar hue for tokens without an icon (stable per symbol). */
export function tokenAvatarHue(symbol: string): number {
  let h = 0;
  for (let i = 0; i < symbol.length; i += 1) h = (h * 31 + symbol.charCodeAt(i)) % 360;
  return h;
}
