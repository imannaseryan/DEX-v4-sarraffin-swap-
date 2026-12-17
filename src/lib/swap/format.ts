// Amount formatting/parsing with bigint base units. No floats touch money
// math except for display-only USD estimates and rate text.

/** Parse a decimal string into base units. Returns null on invalid input. */
export function parseAmount(input: string, decimals: number): bigint | null {
  const s = input.trim().replace(/,/g, '');
  if (!s || s === '.') return null;
  if (!/^\d*\.?\d*$/.test(s)) return null;
  const [whole, fracRaw = ''] = s.split('.');
  if (fracRaw.length > decimals) {
    // More precision than the token supports: reject rather than truncate silently.
    if (/[1-9]/.test(fracRaw.slice(decimals))) return null;
  }
  const frac = fracRaw.slice(0, decimals).padEnd(decimals, '0');
  try {
    return BigInt(whole || '0') * 10n ** BigInt(decimals) + BigInt(frac || '0');
  } catch {
    return null;
  }
}

/** Format base units to a trimmed decimal string (display). */
export function formatAmount(base: bigint | string, decimals: number, maxFrac = 8): string {
  let v: bigint;
  try {
    v = typeof base === 'bigint' ? base : BigInt(base);
  } catch {
    return '0';
  }
  const neg = v < 0n;
  if (neg) v = -v;
  const unit = 10n ** BigInt(decimals);
  const whole = v / unit;
  const frac = v % unit;
  let fracStr = frac.toString().padStart(decimals, '0');
  if (fracStr.length > maxFrac) fracStr = fracStr.slice(0, maxFrac);
  fracStr = fracStr.replace(/0+$/, '');
  const wholeStr = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (neg ? '-' : '') + wholeStr + (fracStr ? `.${fracStr}` : '');
}

/** Format base units for an input field (no thousands separators). */
export function formatAmountInput(base: bigint | string, decimals: number): string {
  return formatAmount(base, decimals, decimals).replace(/,/g, '');
}

export function formatUsd(usd: number | null | undefined): string {
  if (usd === null || usd === undefined || !Number.isFinite(usd)) return '—';
  if (usd === 0) return '$0';
  if (Math.abs(usd) < 0.01) return '<$0.01';
  return '$' + usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatBpsPct(bps: number | null | undefined): string {
  if (bps === null || bps === undefined || !Number.isFinite(bps)) return '—';
  const pct = bps / 100;
  return `${pct.toLocaleString('en-US', { maximumFractionDigits: 2 })}%`;
}

export function shortenAddress(addr: string, head = 6, tail = 4): string {
  if (!addr || addr.length <= head + tail + 1) return addr;
  return `${addr.slice(0, head)}…${addr.slice(-tail)}`;
}

/** Display rate: 1 sell = X buy, from base-unit amounts. */
export function rateText(
  sellAmount: string,
  sellDecimals: number,
  sellSymbol: string,
  buyAmount: string,
  buyDecimals: number,
  buySymbol: string,
): string {
  try {
    const sell = Number(BigInt(sellAmount)) / 10 ** sellDecimals;
    const buy = Number(BigInt(buyAmount)) / 10 ** buyDecimals;
    if (!(sell > 0) || !(buy > 0)) return '—';
    const r = buy / sell;
    const digits = r >= 1000 ? 2 : r >= 1 ? 4 : r >= 0.0001 ? 6 : 10;
    return `1 ${sellSymbol} = ${r.toLocaleString('en-US', { maximumFractionDigits: digits })} ${buySymbol}`;
  } catch {
    return '—';
  }
}

export function sanitizeAmountInput(v: string): string {
  const cleaned = v.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length <= 2) return cleaned;
  return parts[0] + '.' + parts.slice(1).join('');
}
