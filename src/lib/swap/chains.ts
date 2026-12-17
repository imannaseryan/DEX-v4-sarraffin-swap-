// Chain catalogue accessors. The catalogue itself (which chains exist, their
// wire ids, enabled / crossChainOnly flags) is deployment config — see
// ./config.ts SWAP_CHAINS. This module derives the lookup shapes the widget
// consumes and holds chain-generic helpers.

import { DEFAULT_PAIRS, SWAP_CHAINS } from './config';
import type { ChainDef, ChainKey } from './types';

export {
  BTC_NATIVE,
  EVM_NATIVE,
  SOL_NATIVE,
  TON_NATIVE,
  TRX_NATIVE,
  WBNB_ADDRESS,
} from './config';

export const CHAINS: Record<ChainKey, ChainDef> = Object.fromEntries(
  SWAP_CHAINS.map((c) => [c.key, c]),
) as Record<ChainKey, ChainDef>;

/** Enabled chains in selector order. */
export const CHAIN_ORDER: ChainKey[] = SWAP_CHAINS.filter((c) => c.enabled).map((c) => c.key);

/** Chains that can be the sell side (enabled, not destination-only). */
export const SOURCE_CHAINS: ChainKey[] = SWAP_CHAINS.filter((c) => c.enabled && !c.crossChainOnly).map(
  (c) => c.key,
);

/** Chains that can be the buy side (all enabled chains). */
export const DESTINATION_CHAINS: ChainKey[] = CHAIN_ORDER;

export function isNativeToken(chain: ChainKey, address: string): boolean {
  const def = CHAINS[chain];
  return address.toLowerCase() === def.nativeAddress.toLowerCase();
}

/** Default sell/buy pair for a chain; native→native when unconfigured. */
export function defaultPair(chain: ChainKey): { sell: string; buy: string } {
  return DEFAULT_PAIRS[chain] ?? { sell: CHAINS[chain].nativeAddress, buy: CHAINS[chain].nativeAddress };
}

/**
 * Loose recipient-address validation for destination-only chains (Bitcoin,
 * Tron), where the user pastes an address instead of connecting a wallet.
 * Shape check only — the Worker/Rango performs authoritative validation.
 */
export function isValidRecipientAddress(chain: ChainKey, address: string): boolean {
  const s = address.trim();
  const fam = CHAINS[chain].family;
  if (fam === 'bitcoin') {
    return /^(bc1[a-z0-9]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,39})$/i.test(s);
  }
  if (fam === 'tron') {
    return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(s);
  }
  return s.length > 0;
}
