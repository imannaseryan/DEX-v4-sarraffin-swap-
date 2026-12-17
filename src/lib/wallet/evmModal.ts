// Lazy Reown/AppKit modal loader.
//
// Why lazy: creating the Web3Modal at module scope put the whole
// AppKit/WalletConnect UI stack into the initial hydration graph. If any
// of those chunks failed to load or parse on a visitor's browser (stale
// cache after a redeploy, older Safari, filtered network), React
// hydration died silently and EVERY button on the page stopped working
// (owner report 2026-12-17). The modal is now created on the first
// explicit EVM-connect tap, inside a try/catch: a wallet-stack failure
// can no longer take the page down with it, and the injected-wallet
// fallback in useWalletState takes over.
import { config, hasProjectId, projectId } from '@/config';

type ModalLike = {
  open: (options?: { view?: string }) => Promise<void> | void;
  setThemeMode: (mode: 'light' | 'dark') => void;
};

let modalPromise: Promise<ModalLike | null> | null = null;

function storedThemeMode(): 'light' | 'dark' {
  try {
    if (window.localStorage.getItem('sarraff-theme') === 'light') return 'light';
    if (window.localStorage.getItem('sarraff-theme') === 'dark') return 'dark';
  } catch {
    /* storage unavailable */
  }
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

async function createModal(): Promise<ModalLike | null> {
  try {
    const { createWeb3Modal } = await import('@web3modal/wagmi/react');
    const modal = createWeb3Modal({
      wagmiConfig: config,
      projectId: projectId ?? 'sarraff-placeholder',
      enableAnalytics: hasProjectId,
      enableOnramp: hasProjectId,
      // Sarraff's wallet modal owns the unsupported-chain UX; stop AppKit
      // from hijacking the screen with its own switch-network modal.
      allowUnsupportedChain: true,
      themeMode: storedThemeMode(),
      themeVariables: {
        '--w3m-accent': '#10b981',
        '--w3m-color-mix': '#10b981',
        '--w3m-color-mix-strength': 18,
        '--w3m-border-radius-master': '18px',
        '--w3m-z-index': 200,
        '--w3m-font-family': "Poppins, Rubik, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      },
    }) as unknown as ModalLike;
    // Keep the modal on the site theme: prefs writes the choice to
    // <html data-theme> + localStorage "sarraff-theme" on every toggle.
    try {
      const observer = new MutationObserver(() => {
        try {
          modal.setThemeMode(storedThemeMode());
        } catch {
          /* modal gone */
        }
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });
    } catch {
      /* theme sync is cosmetic */
    }
    return modal;
  } catch {
    // Wallet UI stack unavailable (chunk blocked/old browser): callers
    // fall back to direct injected-wallet connect.
    return null;
  }
}

/**
 * Open the Reown wallet modal, creating it on first use.
 * Resolves true when the modal opened, false when the wallet UI stack
 * could not load (caller should use the injected-wallet fallback).
 */
export async function openEvmWalletModal(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!modalPromise) modalPromise = createModal();
  const modal = await modalPromise;
  if (!modal) {
    modalPromise = null; // allow a later retry
    return false;
  }
  try {
    modal.setThemeMode(storedThemeMode());
    await modal.open();
    return true;
  } catch {
    return false;
  }
}
