// Solana wallet stack — loaded lazily (dynamic import) only when the user
// picks the Solana chain. Uses the wallet-adapter classes directly
// (Phantom / Solflare) without the React provider tree.
import { Connection, PublicKey, Transaction, VersionedTransaction } from '@solana/web3.js';
import type { BaseMessageSignerWalletAdapter } from '@solana/wallet-adapter-base';
import { SWAP_ENDPOINTS } from '@/lib/swap/config';

export type SolanaWalletKind = 'phantom' | 'solflare';

// Solana RPC: NEXT_PUBLIC_SOLANA_RPC_URL overrides the config default
// (use a dedicated RPC provider in production; the public endpoint is
// rate-limited).
export const SOLANA_RPC = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || SWAP_ENDPOINTS.solanaRpcDefault;
const TOKEN_PROGRAM_ID = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
const TOKEN_2022_PROGRAM_ID = new PublicKey('TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb');

let adapter: BaseMessageSignerWalletAdapter | null = null;
let adapterKind: SolanaWalletKind | null = null;

// --- Shared connection state -------------------------------------------------
// One singleton adapter serves the header wallet modal and the swap card.
// Every connect/disconnect/account change is broadcast here so all readers
// observe the same connection (the TON stack exposes the same pattern via
// onTonWalletChange). Without this, a wallet connected in one place stayed
// invisible in the other.
export interface SolanaWalletSnapshot {
  address: string | null;
  kind: SolanaWalletKind | null;
}

const AUTOCONNECT_KEY = 'sarraff-solana-autoconnect';
const listeners = new Set<(s: SolanaWalletSnapshot) => void>();
let wiredAdapter: BaseMessageSignerWalletAdapter | null = null;

function snapshot(): SolanaWalletSnapshot {
  const address = adapter?.publicKey?.toBase58() ?? null;
  return { address, kind: address ? adapterKind : null };
}

function emitSolanaChange(): void {
  const s = snapshot();
  listeners.forEach((cb) => {
    try {
      cb(s);
    } catch {
      /* a broken listener must not break wallet events */
    }
  });
}

/** Subscribe to Solana connection changes; fires immediately with the current snapshot. */
export function onSolanaWalletChange(cb: (s: SolanaWalletSnapshot) => void): () => void {
  listeners.add(cb);
  cb(snapshot());
  return () => {
    listeners.delete(cb);
  };
}

function wireAdapterEvents(a: BaseMessageSignerWalletAdapter): void {
  if (wiredAdapter === a) return;
  wiredAdapter = a;
  a.on('connect', () => emitSolanaChange());
  a.on('disconnect', () => emitSolanaChange());
  // Phantom/Solflare also emit account changes when the user switches
  // accounts inside the wallet; the base event map types it loosely.
  const loose = a as unknown as { on?: (ev: string, cb: () => void) => void };
  loose.on?.('accountChanged', () => emitSolanaChange());
}

function persistAutoconnect(kind: SolanaWalletKind | null): void {
  try {
    if (kind) window.localStorage.setItem(AUTOCONNECT_KEY, kind);
    else window.localStorage.removeItem(AUTOCONNECT_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function getSolanaConnection(): Connection {
  return new Connection(SOLANA_RPC, 'confirmed');
}

export async function getSolanaAdapter(kind: SolanaWalletKind): Promise<BaseMessageSignerWalletAdapter> {
  if (adapter && adapterKind === kind) return adapter;
  if (adapter?.connected) await adapter.disconnect().catch(() => undefined);
  if (kind === 'phantom') {
    const { PhantomWalletAdapter } = await import('@solana/wallet-adapter-phantom');
    adapter = new PhantomWalletAdapter();
  } else {
    const { SolflareWalletAdapter } = await import('@solana/wallet-adapter-solflare');
    adapter = new SolflareWalletAdapter();
  }
  adapterKind = kind;
  wireAdapterEvents(adapter);
  return adapter;
}

export function currentSolanaAdapter(): BaseMessageSignerWalletAdapter | null {
  return adapter;
}

export function currentSolanaKind(): SolanaWalletKind | null {
  return snapshot().kind;
}

export async function connectSolanaWallet(kind: SolanaWalletKind): Promise<string> {
  const a = await getSolanaAdapter(kind);
  if (!a.connected) await a.connect();
  if (!a.publicKey) throw new Error('Solana wallet did not return a public key');
  persistAutoconnect(kind);
  emitSolanaChange();
  return a.publicKey.toBase58();
}

export async function disconnectSolanaWallet(): Promise<void> {
  persistAutoconnect(null);
  if (adapter?.connected) await adapter.disconnect().catch(() => undefined);
  emitSolanaChange();
}

export function solanaAddress(): string | null {
  return adapter?.publicKey?.toBase58() ?? null;
}

/**
 * Silent session restore after a page reload. Phantom supports a trusted
 * reconnect that never prompts; Solflare has no silent path, so it is only
 * restored after an explicit user connect (no surprise popups on load).
 * Returns the restored address, or null when nothing was restored.
 */
export async function restoreSolanaWallet(): Promise<string | null> {
  let kind: string | null = null;
  try {
    kind = window.localStorage.getItem(AUTOCONNECT_KEY);
  } catch {
    return null;
  }
  if (kind !== 'phantom') return null;
  try {
    const a = await getSolanaAdapter('phantom');
    if (!a.connected) {
      const connect = a.connect as (o?: { onlyIfTrusted?: boolean }) => Promise<void>;
      await connect.call(a, { onlyIfTrusted: true });
    }
    emitSolanaChange();
    return a.publicKey?.toBase58() ?? null;
  } catch {
    return null;
  }
}

/** SOL balance (lamports) + SPL balances (base units) keyed by mint. Best effort. */
export async function fetchSolanaBalances(address: string): Promise<Map<string, bigint>> {
  const out = new Map<string, bigint>();
  const conn = getSolanaConnection();
  const owner = new PublicKey(address);
  try {
    const lamports = await conn.getBalance(owner);
    out.set('So11111111111111111111111111111111111111112', BigInt(lamports));
  } catch {
    /* best effort */
  }
  for (const programId of [TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID]) {
    try {
      const accounts = await conn.getParsedTokenAccountsByOwner(owner, { programId });
      for (const acc of accounts.value) {
        const info = acc.account.data.parsed?.info;
        const mint = info?.mint as string | undefined;
        const amount = info?.tokenAmount?.amount as string | undefined;
        if (mint && amount !== undefined) {
          const prev = out.get(mint) ?? 0n;
          out.set(mint, prev + BigInt(amount));
        }
      }
    } catch {
      /* best effort */
    }
  }
  return out;
}

export async function fetchMintDecimals(mint: string): Promise<number | null> {
  try {
    const conn = getSolanaConnection();
    const info = await conn.getParsedAccountInfo(new PublicKey(mint));
    const parsed = (info.value?.data as { parsed?: { info?: { decimals?: number } } } | undefined)?.parsed;
    return typeof parsed?.info?.decimals === 'number' ? parsed.info.decimals : null;
  } catch {
    return null;
  }
}

function base64ToBytes(b64: string): Uint8Array {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

/**
 * Sign + send a Worker-built Solana transaction and confirm it.
 * Throws an `expired` error when the blockhash window has passed so the
 * widget re-quotes instead of resending a stale transaction.
 */
export async function signAndSendSolanaSwap(
  base64Tx: string,
  lastValidBlockHeight: number,
): Promise<string> {
  const a = adapter;
  if (!a?.publicKey) throw new Error('Solana wallet is not connected');
  const conn = getSolanaConnection();
  const bytes = base64ToBytes(base64Tx);

  let signature: string;
  let blockhash: string;
  try {
    const vtx = VersionedTransaction.deserialize(bytes);
    blockhash = vtx.message.recentBlockhash;
    const signed = await a.signTransaction(vtx);
    signature = await conn.sendRawTransaction(signed.serialize(), { skipPreflight: false });
  } catch (e) {
    // Legacy transaction fallback (Jupiter /build returns v0; be tolerant).
    if (e instanceof Error && /version|deserialize/i.test(e.message)) {
      const tx = Transaction.from(bytes);
      blockhash = tx.recentBlockhash || (await conn.getLatestBlockhash()).blockhash;
      const signed = await a.signTransaction(tx);
      signature = await conn.sendRawTransaction(signed.serialize(), { skipPreflight: false });
    } else {
      throw e;
    }
  }

  const confirmation = await conn.confirmTransaction(
    { signature, blockhash, lastValidBlockHeight },
    'confirmed',
  );
  if (confirmation.value.err) {
    throw new Error(`Transaction failed on-chain: ${JSON.stringify(confirmation.value.err)}`);
  }
  return signature;
}
