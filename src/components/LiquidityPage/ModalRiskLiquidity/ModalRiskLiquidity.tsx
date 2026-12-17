"use client";

// Risk acknowledgement before the first liquidity action per wallet
// (owner's ModalRiskLiquidity role): impermanent loss, smart-contract risk,
// and the new-pool initial-price warning. Factual, no hype.
import { useEffect, useState } from 'react';
import type { LiqCopy } from '@/lib/liquidity/copy';
import { Modal } from '../shared';
import shared from '../shared.module.css';
import styles from './index.module.css';

export default function ModalRiskLiquidity({
  open,
  copy,
  onAck,
  onCancel,
}: {
  open: boolean;
  copy: LiqCopy;
  onAck: () => void;
  onCancel: () => void;
}) {
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (open) setChecked(false);
  }, [open]);

  return (
    <Modal open={open} title={copy.riskTitle} onClose={onCancel} closeLabel={copy.close}>
      <div className={styles.body}>
        <section>
          <h4 className={styles.h}>{copy.riskIlTitle}</h4>
          <p className={shared.muted}>{copy.riskIlBody}</p>
        </section>
        <section>
          <h4 className={styles.h}>{copy.riskContractTitle}</h4>
          <p className={shared.muted}>{copy.riskContractBody}</p>
        </section>
        <section>
          <h4 className={styles.h}>{copy.riskPriceTitle}</h4>
          <p className={shared.muted}>{copy.riskPriceBody}</p>
        </section>
        <label className={styles.ack}>
          <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
          <span>{copy.riskAck}</span>
        </label>
        <div className={styles.actions}>
          <button type="button" className={shared.ctaGhost} onClick={onCancel}>
            {copy.cancel}
          </button>
          <button type="button" className={shared.cta} disabled={!checked} onClick={onAck}>
            {copy.riskContinue}
          </button>
        </div>
      </div>
    </Modal>
  );
}
