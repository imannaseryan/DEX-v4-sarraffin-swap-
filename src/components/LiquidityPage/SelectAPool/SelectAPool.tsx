"use client";

// Pool state line for the selected pair: exists (with reserves + address),
// new (will be created by the first deposit), or unavailable.
import { formatAmount, shortenAddress } from '@/lib/swap/format';
import type { TokenInfo } from '@/lib/swap/types';
import type { LiqCopy } from '@/lib/liquidity/copy';
import type { PoolState } from '@/lib/liquidity/types';
import { DetailRow } from '../shared';
import shared from '../shared.module.css';
import styles from './index.module.css';

export default function SelectAPool({
  pool,
  tokenA,
  tokenB,
  explorerAddress,
  copy,
}: {
  pool: PoolState;
  tokenA: TokenInfo;
  tokenB: TokenInfo;
  explorerAddress: (addr: string) => string;
  copy: LiqCopy;
}) {
  return (
    <div className={styles.poolBox} aria-live="polite">
      <div className={styles.poolHead}>
        <span className={shared.label}>{copy.selectPool}</span>
        {pool.status === 'loading' && <span className={shared.badge}>{copy.poolLoading}</span>}
        {pool.status === 'exists' && <span className={shared.badge}>{copy.poolExists}</span>}
        {pool.status === 'new' && <span className={`${shared.badge} ${shared.badgeAmber}`}>{copy.poolNew}</span>}
        {pool.status === 'error' && <span className={`${shared.badge} ${shared.badgeAmber}`}>{copy.poolLoading}</span>}
      </div>
      {pool.status === 'exists' && pool.reserveA !== undefined && pool.reserveB !== undefined && (
        <>
          <DetailRow label={copy.poolReserves}>
            <span dir="ltr">
              {formatAmount(pool.reserveA, tokenA.decimals, 4)} {tokenA.symbol} · {formatAmount(pool.reserveB, tokenB.decimals, 4)}{' '}
              {tokenB.symbol}
            </span>
          </DetailRow>
          {pool.pair && (
            <DetailRow label={copy.poolAddress}>
              <a href={explorerAddress(pool.pair)} target="_blank" rel="noreferrer" dir="ltr">
                {shortenAddress(pool.pair, 8, 6)}
              </a>
            </DetailRow>
          )}
        </>
      )}
      {pool.status === 'new' && <div className={shared.warn}>{copy.newPoolWarn}</div>}
    </div>
  );
}
