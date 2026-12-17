import { cookieStorage, createConfig, createStorage, http } from 'wagmi';
import { injected, walletConnect } from 'wagmi/connectors';
import type { Storage } from '@wagmi/core';
import { arbitrum, avalanche, base, bsc, bscTestnet, mainnet, optimism, polygon } from 'wagmi/chains';
import type { Chain } from 'wagmi/chains';
import { SWAP_BRAND } from '@/lib/swap/branding';
import { SWAP_CHAINS } from '@/lib/swap/config';
import type { ChainKey } from '@/lib/swap/types';

export const projectId = process.env.NEXT_PUBLIC_PROJECT_ID as string | undefined;

// The real Reown project id is an owner input (cloud.reown.com). Until it
// lands, the site must still build and run: fall back to an injected-only
// wagmi config (browser-extension wallets) instead of throwing. When the
// id is set, the full Reown/WalletConnect stack takes over unchanged.
export const hasProjectId = !!projectId;

// WalletConnect/Reown metadata comes from the swap branding module.
const metadata = {
  name: SWAP_BRAND.walletMetadata.name,
  description: SWAP_BRAND.walletMetadata.description,
  url: SWAP_BRAND.walletMetadata.url,
  icons: [...SWAP_BRAND.walletMetadata.icons]
};

// EVM chain set mirrors the enabled EVM chains in the swap config
// (src/lib/swap/config.ts SWAP_CHAINS, spec §5.3). BNB first: home default.
// To offer a new EVM chain, add it to SWAP_CHAINS and to this map.
const WAGMI_CHAINS: Partial<Record<ChainKey, Chain>> = {
  bnb: bsc,
  ethereum: mainnet,
  polygon,
  arbitrum,
  base,
  optimism,
  avalanche
};

const evmChains = SWAP_CHAINS.filter((c) => c.enabled && c.family === 'evm')
  .map((c) => WAGMI_CHAINS[c.key])
  .filter((c): c is Chain => !!c);

const chains = [...evmChains, bscTestnet] as const;
const chainTuple = chains as unknown as readonly [Chain, ...Chain[]];

// Plain wagmi config (no @web3modal import): the AppKit modal UI loads
// lazily on the first connect tap (src/lib/wallet/evmModal.ts) so a
// wallet-stack chunk failure can never block page hydration. With the
// owner's Reown project id set, the WalletConnect connector joins the
// injected ones; the lazy modal drives it. Social/email auth was part
// of the old defaultWagmiConfig and returns with the modal if enabled.
export const config = projectId
  ? createConfig({
      chains: chainTuple,
      connectors: [
        injected(),
        walletConnect({ projectId, metadata, showQrModal: false }),
      ],
      multiInjectedProviderDiscovery: true,
      transports: Object.fromEntries(chains.map((c) => [c.id, http()])),
      ssr: true,
      storage: createStorage({
        storage: cookieStorage
      }) as Storage
    })
  : createConfig({
      chains: chainTuple,
      connectors: [injected()],
      // EIP-6963 discovery: each installed extension wallet (MetaMask,
      // Trust, Rabby, …) becomes its own connector so the Sarraff wallet
      // modal can list and connect them by name in placeholder mode.
      multiInjectedProviderDiscovery: true,
      transports: Object.fromEntries(chains.map((c) => [c.id, http()])),
      ssr: true,
      storage: createStorage({
        storage: cookieStorage
      }) as Storage
    });
