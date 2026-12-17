"use client";

import React, { ReactNode, useEffect } from "react";
import { config, hasProjectId, projectId } from "@/config";
import { createWeb3Modal } from "@web3modal/wagmi/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { State, WagmiProvider } from "wagmi";

const queryClient = new QueryClient();

function storedThemeMode(): "light" | "dark" {
  if (typeof window === "undefined") return "dark";
  try {
    if (window.localStorage.getItem("sarraff-theme") === "light") return "light";
    if (window.localStorage.getItem("sarraff-theme") === "dark") return "dark";
  } catch {
    /* storage unavailable */
  }
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

// The modal is always created: useWeb3Modal throws when it is not.
// Without the owner's real Reown project id, a placeholder id keeps the
// modal (and its injected-wallet list) working while WalletConnect relay
// waits for the real id; the wagmi config falls back to injected-only in
// that case and the Sarraff wallet modal connects injected wallets
// directly (see src/config/index.ts and Wallet/useWalletState.ts).
// Analytics/onramp need the real project, so they stay off until it lands.
const modal = createWeb3Modal({
  wagmiConfig: config,
  projectId: projectId ?? "sarraff-placeholder",
  enableAnalytics: hasProjectId,
  enableOnramp: hasProjectId,
  // Sarraff's wallet modal owns the unsupported-chain UX (truthful chain
  // label + warning + network chips); stop AppKit from hijacking the
  // screen with its own switch-network modal.
  allowUnsupportedChain: true,
  // Sarraff clean-ui theming: emerald accent, card-like radius, stacked
  // above the Sarraff wallet overlay (z-index 90).
  themeMode: storedThemeMode(),
  themeVariables: {
    "--w3m-accent": "#10b981",
    "--w3m-color-mix": "#10b981",
    "--w3m-color-mix-strength": 18,
    "--w3m-border-radius-master": "18px",
    "--w3m-z-index": 200,
    "--w3m-font-family": "Poppins, Rubik, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
});

// Keep the Reown modal on the site theme: prefs writes the choice to
// <html data-theme> + localStorage "sarraff-theme" on every toggle.
function useWalletThemeSync() {
  useEffect(() => {
    modal.setThemeMode(storedThemeMode());
    const observer = new MutationObserver(() => {
      modal.setThemeMode(storedThemeMode());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);
}

export default function Web3ModalProvider({ children, initialState }: { children: ReactNode; initialState?: State }) {
  useWalletThemeSync();
  return (
    <WagmiProvider config={config} initialState={initialState}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
