// TON wallet stack — loaded lazily (dynamic import) only when the user
// picks the TON chain, so EVM-only visitors never download it.
import { THEME, TonConnectUI } from '@tonconnect/ui';
import type { TonConnectUiOptions } from '@tonconnect/ui';
import { Cell } from '@ton/core';
import { Buffer } from 'buffer';
import { SWAP_BRAND } from '@/lib/swap/branding';
import { SWAP_ENDPOINTS } from '@/lib/swap/config';

// Manifest URL: NEXT_PUBLIC_TONCONNECT_MANIFEST_URL overrides the branding
// default (branding.ts tonConnect — also the source of
// public/tonconnect-manifest.json).
export const TON_MANIFEST_URL =
  process.env.NEXT_PUBLIC_TONCONNECT_MANIFEST_URL || SWAP_BRAND.tonConnect.manifestUrl;

// Sarraff theming for the TON Connect modal: emerald accent + connect
// button on the site's panel surfaces, rounded like the clean-ui cards.
// The modal follows the site light/dark preference (localStorage
// "sarraff-theme", mirrored on <html data-theme>); applyTonUiTheme()
// refreshes it before every open so a theme toggle is picked up.
function siteTheme(): THEME {
  try {
    const stored = window.localStorage.getItem('sarraff-theme');
    if (stored === 'light') return THEME.LIGHT;
    if (stored === 'dark') return THEME.DARK;
    return document.documentElement.dataset.theme === 'light' ? THEME.LIGHT : THEME.DARK;
  } catch {
    return THEME.DARK;
  }
}

function sarraffUiOptions(): TonConnectUiOptions {
  return {
    // TON Connect strings ship in EN/RU only; FA uses the EN modal copy.
    language: 'en',
    uiPreferences: {
      theme: siteTheme(),
      borderRadius: 'm',
      colorsSet: {
        [THEME.DARK]: {
          accent: '#10b981',
          connectButton: { background: '#10b981', foreground: '#ffffff' },
          telegramButton: '#10b981',
          icon: { success: '#34d399' },
          background: { primary: '#23242f', secondary: '#2c2d3a', segment: '#2c2d3a' },
          text: { primary: '#f4f5fa', secondary: '#9a9cb3' },
        },
        [THEME.LIGHT]: {
          accent: '#059669',
          connectButton: { background: '#059669', foreground: '#ffffff' },
          telegramButton: '#059669',
          icon: { success: '#10b981' },
          background: { primary: '#ffffff', secondary: '#f2f2f7', segment: '#e8e9f1' },
          text: { primary: '#1a1b23', secondary: '#5f6178' },
        },
      },
    },
  };
}

let ui: TonConnectUI | null = null;

export function getTonConnectUI(): TonConnectUI {
  if (!ui) {
    ui = new TonConnectUI({ manifestUrl: TON_MANIFEST_URL, ...sarraffUiOptions() });
  }
  return ui;
}

/** Re-apply the Sarraff palette + current site theme to the live modal. */
export function applyTonUiTheme(): void {
  if (ui) ui.uiOptions = sarraffUiOptions();
}

export function tonAccountAddress(): string | null {
  return getTonConnectUI().account?.address ?? null;
}

/** Connected wallet app name (e.g. "Tonkeeper"), for "via …" labels. */
export function tonWalletAppName(): string | null {
  const w = getTonConnectUI().wallet;
  if (!w) return null;
  const named = w as { name?: string; device?: { appName?: string } };
  return named.name ?? named.device?.appName ?? null;
}

/** Modal open/close notifications (drives the header modal's busy state). */
export function onTonModalStateChange(cb: (opened: boolean) => void): () => void {
  return getTonConnectUI().onModalStateChange((state) => cb(state.status === 'opened'));
}

export async function connectTonWallet(): Promise<void> {
  applyTonUiTheme();
  await getTonConnectUI().openModal();
}

export async function disconnectTonWallet(): Promise<void> {
  await getTonConnectUI().disconnect();
}

export function onTonWalletChange(cb: (address: string | null) => void): () => void {
  const u = getTonConnectUI();
  cb(u.account?.address ?? null);
  return u.onStatusChange((wallet) => cb(wallet?.account?.address ?? null));
}

export async function sendTonSwap(
  messages: { address: string; amount: string; payload?: string }[],
  validUntil: number,
): Promise<{ hash?: string }> {
  const u = getTonConnectUI();
  if (!u.connected) throw new Error('TON wallet is not connected');
  const result = await u.sendTransaction({
    validUntil,
    messages: messages.map((m) => ({
      address: m.address,
      amount: m.amount,
      ...(m.payload ? { payload: m.payload } : {}),
    })),
  });
  // Derive the external-message hash for the explorer link (best effort).
  try {
    const cell = Cell.fromBoc(Buffer.from(result.boc, 'base64'))[0];
    return { hash: cell.hash().toString('hex') };
  } catch {
    return {};
  }
}

// TON API base: NEXT_PUBLIC_TON_API_URL overrides the config default.
const TONAPI = (process.env.NEXT_PUBLIC_TON_API_URL || SWAP_ENDPOINTS.tonApiDefault).replace(/\/+$/, '');

/** Native TON balance (nanotons) + jetton balances (base units) via tonapi. Best effort. */
export async function fetchTonBalances(
  address: string,
  jettonMasters: string[],
): Promise<Map<string, bigint>> {
  const out = new Map<string, bigint>();
  try {
    const res = await fetch(`${TONAPI}/accounts/${encodeURIComponent(address)}`);
    if (res.ok) {
      const data = (await res.json()) as { balance?: number | string };
      if (data.balance !== undefined) out.set('native', BigInt(data.balance));
    }
  } catch {
    /* balance display is best-effort */
  }
  await Promise.all(
    jettonMasters.map(async (master) => {
      try {
        const res = await fetch(
          `${TONAPI}/accounts/${encodeURIComponent(address)}/jettons/${encodeURIComponent(master)}`,
        );
        if (res.ok) {
          const data = (await res.json()) as { balance?: string };
          if (data.balance !== undefined) out.set(master, BigInt(data.balance));
        }
      } catch {
        /* ignore */
      }
    }),
  );
  return out;
}

/** Jetton metadata (symbol/decimals) for pasted-address imports. Best effort. */
export async function fetchJettonMeta(
  master: string,
): Promise<{ symbol: string; name: string; decimals: number } | null> {
  try {
    const res = await fetch(`${TONAPI}/jettons/${encodeURIComponent(master)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      metadata?: { symbol?: string; name?: string; decimals?: string | number };
    };
    const m = data.metadata;
    if (!m) return null;
    const decimals = typeof m.decimals === 'string' ? parseInt(m.decimals, 10) : m.decimals;
    return {
      symbol: m.symbol || master.slice(0, 6) + '…',
      name: m.name || m.symbol || master,
      decimals: Number.isFinite(decimals) ? (decimals as number) : 9,
    };
  } catch {
    return null;
  }
}
