"use client";

// The two deposit amount fields (owner's AddAmount role): token buttons open
// the pair picker, balances + Max on each side, ratio auto-fill is driven by
// the parent through onAmountA/onAmountB.
import { formatAmount, sanitizeAmountInput } from '@/lib/swap/format';
import type { TokenInfo } from '@/lib/swap/types';
import type { LiqCopy } from '@/lib/liquidity/copy';
import { TokenGlyph } from '../shared';
import shared from '../shared.module.css';
import styles from './index.module.css';

function AmountRow({
  token,
  amount,
  balance,
  label,
  ariaLabel,
  onAmount,
  onPickToken,
  onMax,
  copy,
}: {
  token: TokenInfo;
  amount: string;
  balance: bigint | null;
  label: string;
  ariaLabel: string;
  onAmount: (v: string) => void;
  onPickToken: () => void;
  onMax: () => void;
  copy: LiqCopy;
}) {
  return (
    <div className={styles.rowWrap}>
      <div className={styles.rowHead}>
        <span className={shared.label}>{label}</span>
        <span className={styles.balance}>
          {copy.available}:{' '}
          <span dir="ltr">{balance === null ? '—' : formatAmount(balance, token.decimals, 6)}</span>
          {balance !== null && balance > 0n && (
            <button type="button" className={shared.maxBtn} onClick={onMax}>
              {copy.max}
            </button>
          )}
        </span>
      </div>
      <div className={shared.field}>
        <input
          className={shared.amountInput}
          value={amount}
          onChange={(e) => onAmount(sanitizeAmountInput(e.target.value))}
          placeholder="0.0"
          inputMode="decimal"
          aria-label={ariaLabel}
          dir="ltr"
        />
        <button type="button" className={shared.tokenBtn} onClick={onPickToken} aria-label={`${copy.selectToken}: ${token.symbol}`}>
          <TokenGlyph token={token} />
          {token.symbol}
          <span aria-hidden="true">▾</span>
        </button>
      </div>
    </div>
  );
}

export default function AddAmount({
  tokenA,
  tokenB,
  amountA,
  amountB,
  balanceA,
  balanceB,
  onAmountA,
  onAmountB,
  onPickA,
  onPickB,
  onMaxA,
  onMaxB,
  copy,
}: {
  tokenA: TokenInfo;
  tokenB: TokenInfo;
  amountA: string;
  amountB: string;
  balanceA: bigint | null;
  balanceB: bigint | null;
  onAmountA: (v: string) => void;
  onAmountB: (v: string) => void;
  onPickA: () => void;
  onPickB: () => void;
  onMaxA: () => void;
  onMaxB: () => void;
  copy: LiqCopy;
}) {
  return (
    <div className={styles.wrap}>
      <AmountRow
        token={tokenA}
        amount={amountA}
        balance={balanceA}
        label={copy.tokenA}
        ariaLabel={copy.amountA}
        onAmount={onAmountA}
        onPickToken={onPickA}
        onMax={onMaxA}
        copy={copy}
      />
      <div className={styles.plus} aria-hidden="true">
        +
      </div>
      <AmountRow
        token={tokenB}
        amount={amountB}
        balance={balanceB}
        label={copy.tokenB}
        ariaLabel={copy.amountB}
        onAmount={onAmountB}
        onPickToken={onPickB}
        onMax={onMaxB}
        copy={copy}
      />
    </div>
  );
}
