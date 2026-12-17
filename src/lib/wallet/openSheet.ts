// One connect system: every "Connect wallet" CTA on the site (swap card,
// mint page, liquidity page, header pill) opens the same Sarraff connect
// sheet (WalletTag), pre-focused on the relevant network family. The
// sheet owns detection, deep links and errors — CTAs never call wallet
// stacks directly, so a missing provider can never look like a dead
// button (owner report 2026-12-17).

export type WalletFamily = 'evm' | 'ton' | 'solana';

export const OPEN_WALLET_EVENT = 'sarraff:open-wallet';

export function openWalletSheet(family?: WalletFamily): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_WALLET_EVENT, { detail: { family } }));
}

/**
 * Deep-link target for wallet-app browsers: the current page URL with
 * ?autoconnect=<family>, so the sheet reopens and connects as soon as
 * the wallet injects its provider (BlockBazar pattern).
 */
export function autoconnectUrl(family: WalletFamily): string {
  const u = new URL(window.location.href);
  u.searchParams.set('autoconnect', family);
  return u.toString();
}
