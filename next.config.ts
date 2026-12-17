import type { NextConfig } from "next";

// Sarraff ships as a static export on Cloudflare Pages (owner decision
// 2026-12-16). The swap is fully client-side (wagmi/Reown + ethers), so no
// server runtime is needed. NEXT_PUBLIC_PREVIEW=1 only toggles noindex for
// preview deployments; canonicals always point at https://sarraff.in.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Never ship browser source maps (deploy tooling also strips any
  // stray .map files Next emits for polyfill chunks).
  productionBrowserSourceMaps: false,
};

export default nextConfig;
