"use client";

// Shared building blocks for the liquidity page components.
import { useEffect, type ReactNode } from 'react';
import Image from 'next/image';
import type { TokenInfo } from '@/lib/swap/types';
import styles from './shared.module.css';

export function TokenGlyph({ token }: { token: TokenInfo }) {
  if (token.symbol === 'KRNT') {
    return (
      <span className={styles.tokenGlyph}>
        <Image width={24} height={24} sizes="100vw" alt="" src="/homePage/icon/logo.svg" />
      </span>
    );
  }
  if (token.logoURI) {
    return (
      <span className={styles.tokenGlyph}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={token.logoURI} alt="" width={24} height={24} />
      </span>
    );
  }
  return <span className={styles.tokenGlyph}>{token.symbol.slice(0, 1)}</span>;
}

export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.detailRow}>
      <span className={styles.detailLabel}>{label}</span>
      <span className={styles.detailValue}>{children}</span>
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  closeLabel,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  closeLabel: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className={styles.backdrop} onClick={onClose} role="presentation">
      <div className={styles.modal} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHead}>
          <h3 className={styles.modalTitle}>{title}</h3>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label={closeLabel}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Pool share bps -> "0.99%" (display). */
export function formatShare(bps: number): string {
  if (!Number.isFinite(bps) || bps <= 0) return '0%';
  if (bps < 1) return '<0.01%';
  return `${(bps / 100).toLocaleString('en-US', { maximumFractionDigits: 2 })}%`;
}
