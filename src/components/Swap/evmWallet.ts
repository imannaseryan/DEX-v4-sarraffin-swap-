// EVM execution through the wagmi connector signer (WalletConnect sessions
// included). This retires the old window.ethereum path: every transaction
// goes through the connected connector, and approvals are exact-amount.
import { getAccount, readContract, sendTransaction, waitForTransactionReceipt, writeContract } from '@wagmi/core';
import { config } from '@/config';
import type { SwapTxResponse } from '@/lib/swap/types';

export const ERC20_ABI = [
  {
    type: 'function', name: 'allowance', stateMutability: 'view',
    inputs: [{ name: 'owner', type: 'address' }, { name: 'spender', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function', name: 'approve', stateMutability: 'nonpayable',
    inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function', name: 'balanceOf', stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    type: 'function', name: 'decimals', stateMutability: 'view', inputs: [],
    outputs: [{ name: '', type: 'uint8' }],
  },
  {
    type: 'function', name: 'symbol', stateMutability: 'view', inputs: [],
    outputs: [{ name: '', type: 'string' }],
  },
  {
    type: 'function', name: 'name', stateMutability: 'view', inputs: [],
    outputs: [{ name: '', type: 'string' }],
  },
] as const;

export async function readErc20Balance(chainId: number, token: string, owner: string): Promise<bigint | null> {
  try {
    const v = await readContract(config, {
      chainId,
      address: token as `0x${string}`,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [owner as `0x${string}`],
    });
    return v as bigint;
  } catch {
    return null;
  }
}

export async function fetchErc20Meta(
  chainId: number,
  token: string,
): Promise<{ symbol: string; name: string; decimals: number } | null> {
  try {
    const [decimals, symbol, name] = await Promise.all([
      readContract(config, { chainId, address: token as `0x${string}`, abi: ERC20_ABI, functionName: 'decimals' }),
      readContract(config, { chainId, address: token as `0x${string}`, abi: ERC20_ABI, functionName: 'symbol' }).catch(() => token.slice(0, 6) + '…'),
      readContract(config, { chainId, address: token as `0x${string}`, abi: ERC20_ABI, functionName: 'name' }).catch(() => ''),
    ]);
    return { decimals: Number(decimals), symbol: String(symbol), name: String(name || symbol) };
  } catch {
    return null;
  }
}

/**
 * Approve the exact amount if allowance is short. Handles USDT-style tokens
 * that require resetting a non-zero allowance to zero first.
 * Returns the approval tx hash, or null when no approval was needed.
 */
export async function ensureEvmApproval(
  chainId: number,
  approval: { token: string; spender: string; amount: string },
  onPhase: (phase: 'approving') => void,
): Promise<string | null> {
  const account = getAccount(config);
  if (!account.address) throw new Error('Wallet is not connected');
  const owner = account.address;
  // Defense in depth: never ask the wallet to approve a malformed
  // spender/token or a non-positive amount, whatever the API returned.
  const EVM_ADDR = /^0x[0-9a-fA-F]{40}$/;
  if (!EVM_ADDR.test(approval.token) || !EVM_ADDR.test(approval.spender)) {
    throw new Error('Invalid approval address');
  }
  if (!/^\d{1,78}$/.test(approval.amount)) throw new Error('Invalid approval amount');
  const amount = BigInt(approval.amount);
  if (amount <= 0n) throw new Error('Invalid approval amount');
  const allowance = (await readContract(config, {
    chainId,
    address: approval.token as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: [owner, approval.spender as `0x${string}`],
  })) as bigint;
  if (allowance >= amount) return null;

  onPhase('approving');
  if (allowance > 0n) {
    const resetHash = await writeContract(config, {
      chainId,
      address: approval.token as `0x${string}`,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [approval.spender as `0x${string}`, 0n],
    });
    const resetReceipt = await waitForTransactionReceipt(config, { chainId, hash: resetHash });
    if (resetReceipt.status !== 'success') throw new Error('Allowance reset transaction reverted');
  }
  const hash = await writeContract(config, {
    chainId,
    address: approval.token as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'approve',
    args: [approval.spender as `0x${string}`, amount],
  });
  const receipt = await waitForTransactionReceipt(config, { chainId, hash });
  if (receipt.status !== 'success') throw new Error('Approval transaction reverted');
  return hash;
}

export async function sendEvmSwap(chainId: number, tx: Extract<SwapTxResponse, { kind: 'evm' }>): Promise<string> {
  if (!/^0x[0-9a-fA-F]{40}$/.test(tx.to) || !/^0x([0-9a-fA-F]{2})*$/.test(tx.data || '0x')) {
    throw new Error('Invalid swap transaction');
  }
  const hash = await sendTransaction(config, {
    chainId,
    to: tx.to as `0x${string}`,
    data: (tx.data || '0x') as `0x${string}`,
    value: BigInt(tx.value || '0'),
    ...(tx.gas ? { gas: BigInt(tx.gas) } : {}),
  });
  const receipt = await waitForTransactionReceipt(config, { chainId, hash });
  if (receipt.status !== 'success') throw new Error('Swap transaction reverted');
  return hash;
}

export function isUserRejection(e: unknown): boolean {
  if (!e || typeof e !== 'object') return false;
  const err = e as { code?: number | string; name?: string; message?: string };
  if (err.code === 4001 || err.code === 'ACTION_REJECTED') return true;
  const msg = `${err.name || ''} ${err.message || ''}`.toLowerCase();
  return msg.includes('user rejected') || msg.includes('user denied') || msg.includes('rejected the request');
}

export function errorText(e: unknown): string {
  if (e instanceof Error) {
    const short = (e as { shortMessage?: string }).shortMessage;
    return short || e.message.split('\n')[0] || 'Unknown error';
  }
  return 'Unknown error';
}
