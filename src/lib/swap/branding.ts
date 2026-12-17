// Swap branding module — the single source of every brand/deployment value
// the swap widget and swap pages render.
//
// White-label buyers: edit this file (plus ./config.ts for chains/pins and
// the env vars in .env.example) and the whole swap surface rebrands. No
// component hardcodes a brand name, URL, color, or deployment endpoint.
//
// Values below are the Sarraff deployment defaults; changing them changes
// only presentation/deployment wiring, never swap behavior.

import type { Lang } from '../content';

export const SWAP_BRAND = {
  /** Product/brand name shown in fee disclosures, warnings and page copy. */
  brandName: 'Sarraff',
  /** Localized brand names for i18n interpolation ({brand}). */
  brandNames: {
    en: 'Sarraff',
    fa: 'صراف',
    ru: 'Sarraff',
    ar: 'Sarraff',
    es: 'Sarraff',
  } as Record<Lang, string>,
  /** Slug used for localStorage keys etc. (keeps existing keys stable). */
  brandSlug: 'sarraff',
  /** Integrator name reported to wallet connectors / aggregators. */
  integratorName: 'Sarraff',
  /** Logo path on this site (also the TON Connect manifest icon source). */
  logoPath: '/logo-v2.png',
  /** Canonical site origin, no trailing slash. */
  siteUrl: 'https://sarraff.in',

  /** Widget palette (applied as CSS custom properties by SwapWidget). */
  colors: {
    card: '#2c2d3a',
    inset: '#23242f',
    border: '#3b3c4e',
    text: '#ffffff',
    textSoft: '#ccd0e0',
    muted: '#8b8ca7',
    faint: '#4f5069',
    /** Primary action / success accent. */
    accent: '#53f3c3',
    /** Brand accent used for emphasis. */
    brandAccent: '#e33319',
    amber: '#ffb020',
    amberText: '#ffd88a',
    red: '#ff6b6b',
    redBorder: '#ff4d4f',
    redText: '#ffb3b5',
    successText: '#b8ffe9',
  },

  /** TON Connect manifest fields (source for public/tonconnect-manifest.json). */
  tonConnect: {
    name: 'Sarraff',
    manifestUrl: 'https://sarraff.in/tonconnect-manifest.json',
    iconUrl: 'https://sarraff.in/logo-v2.png',
    termsOfUseUrl: 'https://sarraff.in/faq/',
    privacyPolicyUrl: 'https://sarraff.in/faq/',
  },

  /** WalletConnect / Reown modal metadata (src/config/index.ts). */
  walletMetadata: {
    name: 'Sarraff',
    description: 'Sarraff — multi-chain non-custodial swap (BNB Chain, Ethereum, TON, Solana and more)',
    url: 'https://sarraff.in',
    icons: ['https://avatars.githubusercontent.com/u/37784886'],
  },

  links: {
    /** In-site path (after the lang prefix) explaining thin pools, linked from the widget note. */
    thinPoolInfoPath: 'ton',
    /** Support destination shown in docs/footer contexts. */
    supportUrl: 'https://sarraff.in/faq/',
  },

  deployment: {
    /**
     * Default Swap Worker API base URL. NEXT_PUBLIC_SWAP_API_URL overrides
     * this at build time (see .env.example); buyers point it at their own
     * Worker deployment.
     */
    swapApiUrlDefault: 'https://sarraff-swap-api.krntcoin.workers.dev',
  },
} as const;

/** Brand name for a UI language (falls back to the canonical brand name). */
export function brandNameFor(lang: Lang): string {
  return SWAP_BRAND.brandNames[lang] ?? SWAP_BRAND.brandName;
}

/** localStorage key for the persisted slippage setting. */
export const SLIPPAGE_STORAGE_KEY = `${SWAP_BRAND.brandSlug}-swap-slippage-bps`;
