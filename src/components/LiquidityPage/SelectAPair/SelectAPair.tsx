"use client";

// Token picker for a liquidity pair side: curated list with search, plus
// paste-address import with the same verify-the-address warning the swap
// card uses.
import { useEffect, useState } from 'react';
import { looksLikeAddress } from '@/lib/swap/tokens';
import { shortenAddress } from '@/lib/swap/format';
import type { ChainKey, TokenInfo } from '@/lib/swap/types';
import type { LiqCopy } from '@/lib/liquidity/copy';
import { Modal, TokenGlyph } from '../shared';
import shared from '../shared.module.css';
import styles from './index.module.css';

export default function SelectAPair({
  open,
  chain,
  tokens,
  selected,
  disabledAddress,
  onPick,
  onClose,
  resolveImport,
  copy,
}: {
  open: boolean;
  chain: ChainKey;
  tokens: TokenInfo[];
  selected: TokenInfo;
  disabledAddress?: string;
  onPick: (t: TokenInfo) => void;
  onClose: () => void;
  resolveImport: (chain: ChainKey, address: string) => Promise<TokenInfo | null>;
  copy: LiqCopy;
}) {
  const [q, setQ] = useState('');
  const [imported, setImported] = useState<TokenInfo | null>(null);
  const [importing, setImporting] = useState(false);
  const [confirmImport, setConfirmImport] = useState(false);

  useEffect(() => {
    if (open) {
      setQ('');
      setImported(null);
      setConfirmImport(false);
    }
  }, [open]);

  const query = q.trim().toLowerCase();
  const list = tokens.filter(
    (tok) =>
      !query ||
      tok.symbol.toLowerCase().includes(query) ||
      tok.name.toLowerCase().includes(query) ||
      tok.address.toLowerCase() === query,
  );

  useEffect(() => {
    setImported(null);
    setConfirmImport(false);
    if (!looksLikeAddress(chain, q.trim())) return;
    let live = true;
    setImporting(true);
    void resolveImport(chain, q.trim()).then((tok) => {
      if (live) {
        setImported(tok);
        setImporting(false);
      }
    });
    return () => {
      live = false;
    };
  }, [chain, q, resolveImport]);

  const isDisabled = (tok: TokenInfo) =>
    !!disabledAddress && tok.address.toLowerCase() === disabledAddress.toLowerCase();

  return (
    <Modal open={open} title={copy.selectToken} onClose={onClose} closeLabel={copy.close}>
      <input
        className={styles.search}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={copy.searchToken}
        aria-label={copy.searchToken}
        dir="ltr"
      />
      <div className={styles.list}>
        {list.map((tok) => (
          <button
            key={tok.address}
            type="button"
            className={`${styles.row} ${tok.address === selected.address ? styles.rowActive : ''}`}
            disabled={isDisabled(tok)}
            onClick={() => {
              onPick(tok);
              onClose();
            }}
          >
            <TokenGlyph token={tok} />
            <span className={styles.rowText}>
              <span className={styles.rowSymbol}>{tok.symbol}</span>
              <span className={styles.rowName}>{tok.name}</span>
            </span>
            {tok.pinned && <span className={shared.badge}>KRNT</span>}
          </button>
        ))}
        {!list.length && !imported && !importing && <div className={shared.muted}>{copy.noToken}</div>}
        {importing && <div className={shared.muted}>…</div>}
        {imported && !tokens.some((t) => t.address.toLowerCase() === imported.address.toLowerCase()) && (
          <div className={styles.importBox}>
            <div className={styles.row}>
              <TokenGlyph token={imported} />
              <span className={styles.rowText}>
                <span className={styles.rowSymbol}>{imported.symbol}</span>
                <span className={styles.rowName} dir="ltr">
                  {shortenAddress(imported.address, 10, 8)}
                </span>
              </span>
            </div>
            {!confirmImport ? (
              <button type="button" className={shared.ctaGhost} onClick={() => setConfirmImport(true)}>
                {copy.importToken}
              </button>
            ) : (
              <>
                <div className={shared.warn}>
                  <b>{copy.importWarnTitle}</b>
                  <br />
                  {copy.importWarnBody}
                  <br />
                  <span dir="ltr">{imported.address}</span>
                </div>
                <button
                  type="button"
                  className={shared.cta}
                  onClick={() => {
                    onPick(imported);
                    onClose();
                  }}
                >
                  {copy.importConfirm}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
