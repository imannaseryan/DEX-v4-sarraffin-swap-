# Sarraff SEO additive upgrade — notes (2026-12-16)

Branch: `seo/additive-upgrade`. Base: owner's Next.js swap app (design untouched;
swap flow preserved). Hosting decision (owner, 2026-12-16): static export on
Cloudflare Pages. Preview (noindex): https://preview.sarraff-site.pages.dev/

## Routes added (89 prerendered)

- `/` — swap (existing) + server-rendered content sections + footer
- `/learn/` + `/learn/<slug>/` — 13 EN articles; `/fa|ru|ar|es/learn/…` localized
  (59 article files total; RU/AR/ES have 11 slugs — `self-custody-checklist-2026-hacks`
  and `stablecoin-not-a-bank-deposit` are EN/FA only, hreflang emits only existing versions)
- `/ton/` ×5 languages — KRNT jetton, verification steps (HowTo schema), honest pool framing
- `/glossary/` ×5 — 36 terms, canonical English anchor ids (`term-…`), DefinedTermSet schema
- `/faq/` ×5 — base FAQs (corrected, see below) + 4 pack additions per language, FAQPage schema,
  site header/footer (was an orphan page)
- `/swap/` + `/<lang>/swap/` — redirect aliases to `/` (article links use them)
- `/sitemap.xml` (hreflang alternates), `/robots.txt` (AI crawlers allowed),
  `/llms.txt`, `/llms-full.txt`, IndexNow key file at `/532a90d67e5ecc2b2914087c185cde04.txt`
  (**not submitted yet** — submit at production cutover, command in content pack README)

## The 5%-fee finding (from code, verbatim evidence)

**There is no 5% fee, and no Sarraff fee at all, in this codebase.**

- The swap executes through the PancakeSwap V2 router
  `0x10ED43C718714eb63d5aA57B78B54704E256024E` via `swapExactTokensForTokens`
  (`src/components/HomePage/HomePage.tsx`). No fee recipient, fee percentage or
  fee transfer exists anywhere in the repo (grep: `fee|5%|0.05|percent` hits only
  gas-fee FAQ text, `maxFeePerGas`, and unused LiquidityPage mock components).
- The FAQ in this repo has 6 questions and **no "5% fee" question**. (Live-site
  inspection on 2026-12-16 reported one; the live build may differ from this repo
  state, or the inspection misread. Either way, nothing in the source supports a
  5% figure, so no fee figure is stated in new copy.)
- Costs a user actually pays: the PancakeSwap pool's built-in liquidity-provider
  fee (part of the pool price) + BNB Chain gas. New FAQ copy says exactly this.
- Related correction: the old FAQ claimed "Our smart contracts have been rigorously
  audited by third-party security firms." Sarraff has no contracts of its own in this
  repo and no published audit in the knowledge base, so the claim was replaced with
  a factual answer (router contract named; no published Sarraff audit; verify + test small).

## Swap correctness fix (owner to review in PR)

The displayed rate was **hardcoded** (`SWAP_RATE = 23315.3`, "1 KRNT = 0.00004289 WBNB")
and `amountOutMin` was set to that stale estimate with zero slippage tolerance.
Live pool check 2026-12-16: `getAmountsOut(1 KRNT)` = **0.00003306 WBNB** — the pool
price sits ~23% below the hardcoded rate, so swaps quoted from the old constant would
mostly revert. Now:

- Estimate comes from live `getAmountsOut` / `getAmountsIn` (read-only router calls).
- Minimum received = quote × 0.995 (0.5% slippage tolerance), shown in the card.
- If the RPC quote fails, the old constant is used as a labeled fallback
  ("Pool quote unavailable — interface estimate shown").
- Swap execution path (approve → `swapExactTokensForTokens`, gas settings) unchanged.

## Other decisions

- Fake chart removed: "+227.543364 WBNB / Past 24 Hours", inert 24H/1W/1M tags and the
  static SVG chart had **no data source** (hardcoded strings + decorative SVG). Replaced
  with a factual pool line; the space below the widget now carries real content sections.
  If a real price-history source is added later, the chart can return with real data.
- Dead nav slots wired: Liquidity→Learn, Minting→TON, Developer→Glossary; profile icon→FAQ.
- White band fixed: global `--background` was `#ffffff`; site is dark (`#1a1b23`).
- AppKit wallet dialog: `themeMode: "light"` → `"dark"` (matches site; fixes the
  half-white/half-black button look), metadata name/url corrected to Sarraff/sarraff.in.
- Root layout no longer reads cookies (`headers()`), so every page prerenders and the
  static export works. Wallet connection is client-side as before.
- Multiple root layouts via route groups `(en)` / `(intl)/[lang]` so FA/AR pages ship
  real `<html lang dir="rtl">`.
- `NEXT_PUBLIC_PROJECT_ID` (Reown) must be set in the Pages project env for production;
  the preview was built with a placeholder, so wallet connect may not complete there.
  The live Vercel env holds the real value — copy it to Pages before cutover.

## Publishing new articles (workflow)

Articles are files — no code changes needed to publish:

1. Add `content/articles/<lang>/<slug>.md` with frontmatter:
   `title, description, slug (learn/<slug>), type: article, lang, category, date, og_image`.
2. Add the OG card `public/assets/og/<slug>.jpg` (1200×630).
3. Link it from ≥3 existing articles + ≥2 glossary terms (`/glossary/#term-…`).
4. Rebuild + redeploy (`npm run build`, then `tools/deploy-pages.py out sarraff-site main`).
   Sitemap, hreflang, hub cards and schema update automatically.
5. Glossary: append a `## Term` section to `content/glossary/<lang>.md` **in the same
   position in every language** (anchors map to the English term by order).
6. FAQ additions: append `## Question` blocks to `content/faq-additions-<lang>.md`.

## Production cutover checklist (sarraff.in → Cloudflare Pages) — PREPARED, NOT EXECUTED

Current DNS (verified 2026-12-16 via public DoH): NS `ns1.vercel-dns.com`,
`ns2.vercel-dns.com`; apex A `216.198.79.1` + `64.29.17.1` (TTL 1800); **no MX, no TXT,
no www record** — no email to preserve on this domain.

1. Owner: merge the PR / approve production deploy. Build production export
   (`npm run build` without `NEXT_PUBLIC_PREVIEW`), set `NEXT_PUBLIC_PROJECT_ID` in
   Pages env, deploy branch `main` to project `sarraff-site`.
2. Cloudflare dashboard (krntcoin@gmail.com account): Add site `sarraff.in` (Free plan).
   Cloudflare scans existing records — confirm the two A records import (they will be
   replaced by Pages records next step; keep them until cutover for rollback).
3. Pages project `sarraff-site` → Custom domains → add `sarraff.in` and `www.sarraff.in`.
   Cloudflare creates the proxied CNAME/apex records automatically once the zone is active.
4. Owner at registrar: change nameservers from `ns1/ns2.vercel-dns.com` to the two
   Cloudflare nameservers shown in the zone overview. (Only the owner can do this step.)
5. Wait for zone activation (minutes–hours), then verify: `https://sarraff.in/` serves the
   new build, `www` redirects/serves, `/sitemap.xml` + `/robots.txt` live, swap quote loads.
6. Submit IndexNow (command in content pack README) and add the domain to Google Search
   Console + Bing (TXT verification in the new CF zone; owner clicks REQUEST INDEXING).
7. Rollback path: point NS back to Vercel; the Vercel deployment stays untouched until
   the owner deletes it.

## Open owner questions

1. TON phase 2: in-app TON swap widget (STON.fi/DeDust SDK) — yes/no? (Currently: link out only.)
2. "Investment Literacy" pillar localizations (RU Инвестиционная грамотность ·
   AR الثقافة الاستثمارية · ES Educación financiera · FA سواد سرمایه‌گذاری) — keep or rename?
3. Real Reown `NEXT_PUBLIC_PROJECT_ID` for the Pages env (copy from Vercel env).
4. The two EN/FA-only articles (`self-custody-checklist-2026-hacks`,
   `stablecoin-not-a-bank-deposit`) — localize to RU/AR/ES in the next content wave?
5. GitHub: fork `mehrdadseifi2004-blockchain/DEX-v4-sarraffin-swap-` to `imannaseryan`
   (the Muse GitHub App cannot fork/create repos — 403). After the fork exists and is
   selected for the App, this branch + PR can be pushed to the owner's repo.
