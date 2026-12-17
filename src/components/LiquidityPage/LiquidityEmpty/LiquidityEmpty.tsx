"use client";

// Empty positions state (owner's LiquidityEmpty role).
import type { LiqCopy } from '@/lib/liquidity/copy';
import shared from '../shared.module.css';
import styles from './index.module.css';

export default function LiquidityEmpty({
  copy,
  connectHint,
  onConnect,
  connectLabel,
}: {
  copy: LiqCopy;
  connectHint?: boolean;
  onConnect?: () => void;
  connectLabel?: string;
}) {
  return (
    <div className={styles.empty}>
      <div className={styles.icon} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3c2.5 3.2 5.5 6.6 5.5 10a5.5 5.5 0 1 1-11 0C6.5 9.6 9.5 6.2 12 3z" />
        </svg>
      </div>
      <div className={styles.title}>{connectHint ? copy.positionsConnect : copy.emptyTitle}</div>
      {!connectHint && <p className={shared.muted}>{copy.emptyBody}</p>}
      {connectHint && onConnect && (
        <button type="button" className={shared.cta} onClick={onConnect}>
          {connectLabel ?? copy.connectWallet}
        </button>
      )}
    </div>
  );
}
