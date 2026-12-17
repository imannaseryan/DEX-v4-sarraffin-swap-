"use client";

// Remove-liquidity panel (owner's RemoveAmount role): percent selector,
// expected + minimum amounts from slippage, LP approval + execute are driven
// by the parent's execute callback (which owns the risk gate).
import { useMemo, useState } from 'react';
import { formatAmount } from '@/lib/swap/format';
import type { LiqCopy } from '@/lib/liquidity/copy';
import { quoteRemove, type RemoveQuote } from '@/lib/liquidity/math';
import type { LiqPhase, Position } from '@/lib/liquidity/types';
import LiquidityDetails from '../LiquidityDetails/LiquidityDetails';
import { TokenGlyph, formatShare } from '../shared';
import shared from '../shared.module.css';
import styles from './index.module.css';

const PERCENTS = [25, 50, 75, 100];

export default function RemoveAmount({
  position,
  slippageBps,
  phase,
  error,
  onExecute,
  copy,
}: {
  position: Position;
  slippageBps: number;
  phase: LiqPhase;
  error: string | null;
  onExecute: (quote: RemoveQuote) => void;
  copy: LiqCopy;
}) {
  const [percent, setPercent] = useState(100);
  const isTon = position.chain === 'ton';

  const quote = useMemo(
    () =>
      quoteRemove({
        lpBalance: position.lpBalance,
        percent,
        reserveA: position.reserveA,
        reserveB: position.reserveB,
        totalSupply: position.totalSupply,
        slippageBps,
      }),
    [position, percent, slippageBps],
  );

  const busy = phase === 'approving' || phase === 'removing' || phase === 'confirming';
  const ctaLabel =
    phase === 'approving'
      ? copy.approving.replace('{token}', 'LP')
      : phase === 'removing' || phase === 'confirming'
        ? copy.removing
        : copy.removeLiquidity;

  return (
    <div className={styles.wrap}>
      <div className={styles.pairHead}>
        <span className={styles.pairTokens}>
          <TokenGlyph token={position.tokenA} />
          <TokenGlyph token={position.tokenB} />
          <b>
            {position.tokenA.symbol} / {position.tokenB.symbol}
          </b>
        </span>
        <span className={shared.badge}>
          {copy.poolShare}: {formatShare(position.shareBps)}
        </span>
      </div>

      <div>
        <div className={shared.label}>{copy.removePercent}</div>
        <div className={styles.percentBig} dir="ltr">
          {percent}%
        </div>
        <div className={shared.chips}>
          {PERCENTS.map((p) => (
            <button
              key={p}
              type="button"
              className={`${shared.chip} ${percent === p ? shared.chipActive : ''}`}
              onClick={() => setPercent(p)}
              aria-pressed={percent === p}
            >
              {p}%
            </button>
          ))}
        </div>
        <input
          className={styles.range}
          type="range"
          min={1}
          max={100}
          step={1}
          value={percent}
          onChange={(e) => setPercent(parseInt(e.target.value, 10))}
          aria-label={copy.removePercent}
        />
      </div>

      <LiquidityDetails
        rows={[
          {
            label: copy.lpBalance,
            value: (
              <span dir="ltr">
                {formatAmount(quote.liquidity, position.lpDecimals, 6)} / {formatAmount(position.lpBalance, position.lpDecimals, 6)}
              </span>
            ),
          },
          {
            label: copy.youReceive,
            value: (
              <span dir="ltr">
                {formatAmount(quote.amountA, position.tokenA.decimals, 6)} {position.tokenA.symbol} ·{' '}
                {formatAmount(quote.amountB, position.tokenB.decimals, 6)} {position.tokenB.symbol}
              </span>
            ),
          },
          ...(!isTon
            ? [
                {
                  label: copy.minReceive,
                  value: (
                    <span dir="ltr">
                      {formatAmount(quote.minA, position.tokenA.decimals, 6)} {position.tokenA.symbol} ·{' '}
                      {formatAmount(quote.minB, position.tokenB.decimals, 6)} {position.tokenB.symbol}
                    </span>
                  ),
                },
              ]
            : []),
        ]}
      />

      {isTon && <div className={shared.info}>{copy.removeNoteTon}</div>}
      {!isTon && (position.aWrappedNative || position.bWrappedNative) && <div className={shared.info}>{copy.removeNoteEth}</div>}
      {error && <div className={shared.error}>{error}</div>}

      <button type="button" className={shared.cta} disabled={busy || quote.liquidity <= 0n} onClick={() => onExecute(quote)}>
        {busy && <span className={shared.spin} aria-hidden="true" />}
        {ctaLabel}
      </button>
    </div>
  );
}
