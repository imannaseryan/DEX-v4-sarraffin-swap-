// Sarraff Pages advanced-mode worker (CSP hardening, 2026-12-17).
//
// Responsibilities:
//   1. Security headers on every response. Direct-upload deploys do not
//      reliably apply _headers, so headers are set here and verified
//      live with curl after each deploy. (This worker replaces the
//      public/_headers file used by the 2026-12-17 audit fix; every
//      rule from that file is replicated below.)
//   2. Content-Security-Policy with per-page SHA-256 hashes for the
//      inline scripts Next.js emits (RSC payload + theme init), so
//      script-src drops 'unsafe-inline' (the KRNT-proven pattern).
//      'wasm-unsafe-eval' stays: wallet crypto (Solana/TON SDKs) runs
//      WebAssembly. If hashing ever fails, a baseline CSP with
//      'unsafe-inline' is served instead of breaking the page.
//      'strict-dynamic' is deliberately NOT used: it would make host
//      sources ('self') inert for parser-inserted Next.js chunks.
//      Dynamically imported self-hosted chunks stay covered by 'self';
//      wallet SDKs are bundled, and their external surfaces are the
//      enumerated connect-src / frame-src origins below.
//   3. Static site: only GET/HEAD are accepted.
//   4. Long-lived immutable caching for hashed /_next/static/ assets,
//      and the Cross-Origin-Resource-Policy split the wallet flows
//      need (manifest + token icons are fetched cross-origin by
//      TON wallets; everything else stays same-origin).
//
// style-src keeps 'unsafe-inline': React style attributes plus the
// <style> elements Reown AppKit / TON Connect UI inject at runtime
// cannot be hashed. Inline style cannot execute script; the XSS
// surface that mattered (script execution) is closed by script-src.
//
// Everything else is served from static assets unchanged.

const BASE_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), " +
    "interest-cohort=()",
  // Wallet popups (Coinbase, WalletConnect) need allow-popups; plain
  // same-origin would sever window.opener for those flows.
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
};

// Wallet/RPC origins the bundle actually calls. TON Connect bridges
// are per-wallet (from the wallets list), so a new wallet may need
// its bridge host added here when it appears.
const CONNECT_SRC = [
  "'self'",
  "https://sarraff-swap-api.krntcoin.workers.dev",
  "https://*.walletconnect.com",
  "https://*.walletconnect.org",
  "wss://*.walletconnect.com",
  "wss://*.walletconnect.org",
  "https://api.web3modal.org",
  "https://as.coinbase.com",
  "https://cca-lite.coinbase.com",
  "https://*.cbhq.net",
  "https://keys.coinbase.com",
  "https://rpc.wallet.coinbase.com",
  "https://go.cb-w.com",
  "https://eth.merkle.io",
  "https://bsc-dataseed.binance.org",
  "https://bsc-dataseed1.binance.org",
  "https://polygon-rpc.com",
  "https://arb1.arbitrum.io",
  "https://mainnet.base.org",
  "https://mainnet.optimism.io",
  "https://api.avax.network",
  "https://56.rpc.thirdweb.com",
  "https://bsc-rpc.publicnode.com",
  "https://ethereum-rpc.publicnode.com",
  "https://arbitrum-one-rpc.publicnode.com",
  "https://base-rpc.publicnode.com",
  "https://1rpc.io",
  "https://eth.drpc.org",
  "https://data-seed-prebsc-1-s1.bnbchain.org",
  "https://api.mainnet-beta.solana.com",
  "https://connect.solflare.com",
  "https://tonapi.io",
  "https://*.tonapi.io",
  "https://toncenter.com",
  "https://config.ton.org",
  "https://api.ston.fi",
  "https://s.ton-connect.io",
  "https://raw.githubusercontent.com",
  "https://ton-connect-bridge.bgwapi.io",
  "https://ton-connect-bridge.echooo.link",
  "https://tonconnectbridge.mytonwallet.org",
  "https://ton-connect.mytokenpocket.vip",
  "https://ton-bridge.safepal.com",
  "https://tonbridge.telegram.org",
  "https://sse-bridge.hot-labs.org",
  "https://tc.architecton.su",
  "https://tc.nicegram.app",
  "https://connect.tonhubapi.com",
  "https://bridge.dewallet.pro",
  "https://bridge.mirai.app",
  "https://bridge.uxuy.me",
  "https://connect.gramwallet.io",
  "https://connect.mytonwallet.org",
  "https://connect.token.im",
  "https://dapp.gateio.services",
  "https://go-bridge.tomo.inc",
  "https://wallet-bridge.fintopio.com",
  "https://analytics.ton.org",
].join(" ");

const FRAME_SRC = [
  "https://verify.walletconnect.com",
  "https://verify.walletconnect.org",
  "https://*.walletconnect.com",
  "https://*.walletconnect.org",
  "https://app.safe.global",
  "https://connect.solflare.com",
  "https://keys.coinbase.com",
].join(" ");

// TON Connect UI sets an EMPTY ontouchstart attribute on <body> at
// runtime (its iOS :active enabler: body.setAttribute("ontouchstart",
// "")). Attribute handlers are governed by script-src-attr, which
// falls back to script-src; hashes only apply to them with
// 'unsafe-hashes'. Authorizing the SHA-256 of the empty string lets
// exactly that no-op handler compile and nothing else — no inline
// handler with actual code can ever match it. (Verified live:
// without this, Chromium logs one script-src-attr violation per page
// from the TON Connect chunk; with it, zero.)
const EMPTY_HANDLER = "'unsafe-hashes' 'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='";

function cspWithHashes(hashes) {
  const scriptSrc = hashes.length
    ? `'self' ${hashes.map((h) => `'sha256-${h}'`).join(" ")} 'wasm-unsafe-eval' ${EMPTY_HANDLER}`
    : `'self' 'wasm-unsafe-eval' ${EMPTY_HANDLER}`;
  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.reown.com",
    // Token logos and wallet icons come from many CDNs; images cannot
    // execute script in <img> context.
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https://fonts.gstatic.com https://fonts.reown.com",
    `connect-src ${CONNECT_SRC}`,
    `frame-src ${FRAME_SRC}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

// Strict CSP without per-page hashes: non-HTML assets and ranged
// responses never execute inline script, so they never need hashes —
// and never get 'unsafe-inline' either.
const STRICT_CSP = cspWithHashes([]);

// Availability guard for the (near-impossible) hashing-failure path on
// HTML only: better a working page with the old baseline than a dead
// page. Normal HTML responses never carry this.
const FALLBACK_CSP = STRICT_CSP.replace(
  "script-src 'self'",
  "script-src 'self' 'unsafe-inline'"
);

async function sha256Base64(text) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text)
  );
  let bin = "";
  for (const b of new Uint8Array(digest)) bin += String.fromCharCode(b);
  return btoa(bin);
}

async function inlineScriptHashes(html) {
  const hashes = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const attrs = m[1] || "";
    if (/\bsrc\s*=/i.test(attrs)) continue; // external script: 'self' covers it
    const content = m[2] || "";
    if (!content) continue;
    hashes.push(await sha256Base64(content));
  }
  return [...new Set(hashes)];
}

// CORP split (replicates the old _headers rules): subresource
// directories stay same-origin; the TON Connect manifest, token
// icons and logos are fetched cross-origin by wallets/other origins.
function corpFor(pathname) {
  if (
    pathname === "/tonconnect-manifest.json" ||
    pathname.startsWith("/tokens/") ||
    pathname.startsWith("/logo")
  ) {
    return "cross-origin";
  }
  if (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/fonts/") ||
    pathname.startsWith("/homePage/") ||
    pathname.startsWith("/liquidityPage/")
  ) {
    return "same-origin";
  }
  return null;
}

function withSecurityHeaders(response, csp, pathname) {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(BASE_HEADERS)) headers.set(k, v);
  headers.set("Content-Security-Policy", csp);
  headers.set("X-Frame-Options", "DENY");
  const corp = corpFor(pathname);
  if (corp) headers.set("Cross-Origin-Resource-Policy", corp);
  if (pathname.startsWith("/_next/static/")) {
    // Content-hashed filenames: safe to cache forever.
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
  }
  if (pathname === "/tonconnect-manifest.json") {
    // TON wallets fetch the manifest cross-origin.
    headers.set("Access-Control-Allow-Origin", "*");
  }
  return headers;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Canonical host: www.sarraff.in -> https://sarraff.in (301,
    // path+query preserved). KRNT-pattern host rule; everything
    // else falls through to ASSETS with CSP-hash logic intact.
    if (url.hostname === "www.sarraff.in") {
      const target = new URL(request.url);
      target.protocol = "https:";
      target.hostname = "sarraff.in";
      target.port = "";
      const headers = withSecurityHeaders(
        new Response(null),
        STRICT_CSP,
        url.pathname
      );
      headers.set("Location", target.toString());
      headers.set("Cache-Control", "public, max-age=3600");
      return new Response(null, { status: 301, headers });
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      const headers = withSecurityHeaders(
        new Response(null),
        STRICT_CSP,
        url.pathname
      );
      headers.set("Allow", "GET, HEAD");
      headers.set("Content-Type", "text/plain; charset=utf-8");
      return new Response("Method Not Allowed", { status: 405, headers });
    }

    const response = await env.ASSETS.fetch(request);
    const contentType = response.headers.get("Content-Type") || "";
    const isHtml = contentType.includes("text/html");

    if (!isHtml || response.status === 304) {
      const headers = withSecurityHeaders(response, STRICT_CSP, url.pathname);
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

    // HTML: buffer the body to hash inline scripts for a strict CSP.
    // Range requests skip buffering (browsers do not range documents;
    // a ranged body could not carry a trustworthy hash set anyway).
    // HEAD has no body to hash, so fetch the GET twin internally and
    // answer with the same hashed CSP a browser would see on GET.
    if (request.headers.has("Range")) {
      const headers = withSecurityHeaders(response, STRICT_CSP, url.pathname);
      headers.delete("Access-Control-Allow-Origin");
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

    if (request.method === "HEAD") {
      try {
        const getRes = await env.ASSETS.fetch(
          new Request(request.url, { headers: request.headers })
        );
        const hashes = await inlineScriptHashes(await getRes.text());
        const headers = withSecurityHeaders(
          response,
          cspWithHashes(hashes),
          url.pathname
        );
        headers.delete("Access-Control-Allow-Origin");
        return new Response(null, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      } catch (e) {
        const headers = withSecurityHeaders(response, FALLBACK_CSP, url.pathname);
        headers.delete("Access-Control-Allow-Origin");
        return new Response(null, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      }
    }

    const fallback = response.clone();
    try {
      const html = await response.text();
      const hashes = await inlineScriptHashes(html);
      const headers = withSecurityHeaders(
        response,
        cspWithHashes(hashes),
        url.pathname
      );
      headers.delete("Access-Control-Allow-Origin");
      headers.delete("Content-Length");
      return new Response(html, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    } catch (e) {
      const headers = withSecurityHeaders(fallback, FALLBACK_CSP, url.pathname);
      headers.delete("Access-Control-Allow-Origin");
      return new Response(fallback.body, {
        status: fallback.status,
        statusText: fallback.statusText,
        headers,
      });
    }
  },
};
