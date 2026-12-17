"use client";

// Detail rows + fee explainer (owner's LiquidityDetails role). Used by the
// add card (rate, share, minimums, fees) and by position cards.
import type { ReactNode } from 'react';
import { DetailRow } from '../shared';
import shared from '../shared.module.css';
import styles from './index.module.css';

export interface DetailItem {
  label: string;
  value: ReactNode;
}

export default function LiquidityDetails({
  rows,
  feeTitle,
  feeBody,
}: {
  rows: DetailItem[];
  feeTitle?: string;
  feeBody?: string;
}) {
  return (
    <div className={styles.wrap}>
      {rows.length > 0 && (
        <div className={styles.rows}>
          {rows.map((r, i) => (
            <DetailRow key={`${r.label}-${i}`} label={r.label}>
              {r.value}
            </DetailRow>
          ))}
        </div>
      )}
      {feeBody && (
        <div className={shared.info}>
          {feeTitle && (
            <>
              <b>{feeTitle}</b>
              <br />
            </>
          )}
          {feeBody}
        </div>
      )}
    </div>
  );
}
