"use client";

// Success modal (owner's ModalSuccessQrCode role): confirmation, explorer
// link, and a copy-link action.
import { useEffect, useState } from 'react';
import type { LiqCopy } from '@/lib/liquidity/copy';
import { Modal } from '../shared';
import shared from '../shared.module.css';
import styles from './index.module.css';

export default function ModalSuccessQrCode({
  open,
  copy,
  heading,
  explorerUrl,
  onClose,
}: {
  open: boolean;
  copy: LiqCopy;
  heading: string;
  explorerUrl?: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) setCopied(false);
  }, [open]);

  const copyLink = async () => {
    if (!explorerUrl) return;
    try {
      await navigator.clipboard.writeText(explorerUrl);
      setCopied(true);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <Modal open={open} title={copy.successTitle} onClose={onClose} closeLabel={copy.close}>
      <div className={styles.body}>
        <div className={styles.check} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12.5l5 5L20 6.5" />
          </svg>
        </div>
        <div className={styles.heading}>{heading}</div>
        {explorerUrl && (
          <div className={styles.actions}>
            <a className={shared.cta} href={explorerUrl} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              {copy.viewTx}
            </a>
            <button type="button" className={shared.ctaGhost} onClick={() => void copyLink()}>
              {copied ? copy.copied : copy.copyLink}
            </button>
          </div>
        )}
        <button type="button" className={shared.ctaGhost} onClick={onClose}>
          {copy.done}
        </button>
      </div>
    </Modal>
  );
}
