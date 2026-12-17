"use client";

// Token icon with a guaranteed-visible fallback. Renders the token's
// self-hosted icon (absolute root path — immune to client-navigation
// route changes); if the image fails to load for any reason, swaps to a
// generated initial-letter avatar instead of the browser's broken-image
// placeholder (owner report 2026-12-17).
import { useEffect, useState } from 'react';
import { tokenAvatarHue, tokenIconUrl } from '@/lib/swap/tokenIcons';
import type { TokenInfo } from '@/lib/swap/types';
import styles from './TokenIcon.module.css';

export default function TokenIcon({
  token,
  size = 24,
  className,
}: {
  token: TokenInfo;
  size?: number;
  className?: string;
}) {
  const url = tokenIconUrl(token.symbol, token.logoURI);
  const [failed, setFailed] = useState(false);

  // A new token (selector pick, chain switch) gets a fresh load attempt.
  useEffect(() => {
    setFailed(false);
  }, [url, token.chain, token.address]);

  if (!url || failed) {
    const hue = tokenAvatarHue(token.symbol);
    return (
      <span
        className={`${styles.avatar} ${className ?? ''}`}
        style={{
          width: size,
          height: size,
          fontSize: Math.max(10, Math.round(size * 0.46)),
          background: `linear-gradient(135deg, hsl(${hue} 62% 46%), hsl(${(hue + 36) % 360} 62% 36%))`,
        }}
        aria-hidden="true"
      >
        {token.symbol.replace(/[^A-Za-z0-9]/g, '').slice(0, 1).toUpperCase() || '?'}
      </span>
    );
  }

  return (
    // Plain <img>: icons are small self-hosted files; next/image adds no
    // value with unoptimized static export and complicates onError.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`${styles.img} ${className ?? ''}`}
      src={url}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
