"use client";

import React, { ReactNode, useEffect } from "react";
import { config } from "@/config";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { State, WagmiProvider } from "wagmi";
import ErrorBoundary from "@/components/Site/ErrorBoundary";

const queryClient = new QueryClient();

// The Reown/AppKit modal is created lazily on the first EVM-connect tap
// (src/lib/wallet/evmModal.ts). Creating it here at module scope put the
// whole wallet UI stack into the initial hydration graph: one failed
// chunk silently killed hydration and every button on the page
// (2026-12-17). Providers stay light so the page always hydrates.
function useHydrationFlag() {
  useEffect(() => {
    const w = window as unknown as { __sarraffHydrated?: boolean };
    w.__sarraffHydrated = true;
    try {
      window.sessionStorage.removeItem("sarraff-hydration-retry");
    } catch {
      /* storage unavailable */
    }
  }, []);
}

export default function Web3ModalProvider({ children, initialState }: { children: ReactNode; initialState?: State }) {
  useHydrationFlag();
  return (
    <WagmiProvider config={config} initialState={initialState}>
      <QueryClientProvider client={queryClient}>
        <ErrorBoundary>{children}</ErrorBoundary>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
