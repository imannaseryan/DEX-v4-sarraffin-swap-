# Sarraff articles — content guide

Articles are plain Markdown files. The site reads them at build time
(`src/lib/articles.ts`), so **publishing a new article needs no code
change**: drop one `.md` file per language into the folders below,
rebuild, and the article page, index card, tag pages, hreflang pair and
sitemap entries appear automatically.

```
content/articles/
  en/<slug>.md     English version  -> /articles/<slug>/
  fa/<slug>.md     Persian version  -> /fa/articles/<slug>/
  ru/<slug>.md     Russian version  -> /ru/articles/<slug>/
```

Use the **same slug** (file name) in every language so the EN, FA and
RU pages pair up for hreflang. Slugs are lowercase kebab-case English,
e.g. `how-token-swaps-work.md`.

## Frontmatter spec

Every file starts with a frontmatter block:

```markdown
---
title: "How token swaps work"
description: "One or two plain sentences used as the meta description and index-card summary."
date: 2026-12-16
tags: [swaps, basics]
keywords: [token swap, dex swap, automated market maker, liquidity pool]
lang: en
---

Article body in Markdown…
```

| Field         | Required | Notes                                                                 |
| ------------- | -------- | --------------------------------------------------------------------- |
| `title`       | yes      | Page `<h1>` and title tag. Quote it if it contains a colon.           |
| `description` | yes      | Meta description + card text. Keep it factual, ~150–160 characters.   |
| `date`        | yes      | `YYYY-MM-DD`. Drives ordering, prev/next links and sitemap `lastModified`. |
| `tags`        | yes      | Tag slugs (English, kebab-case). Each tag gets `/articles/tag/<tag>/`, `/fa/articles/tag/<tag>/` and `/ru/articles/tag/<tag>/`. Reuse existing tags where possible: `basics`, `swaps`, `liquidity`, `risk`, `safety`, `wallets`, `ton`, `evm`. New tags work automatically; add a display label in `TAG_LABELS` in `src/lib/articles.ts` if you want a nicer name than the slug. |
| `keywords`    | yes      | Search keywords; emitted as JSON-LD `keywords` and the keywords meta tag. |
| `lang`        | yes      | `en`, `fa` or `ru`, matching the folder.                              |

Lists accept either inline form (`tags: [a, b]`) or block form:

```yaml
tags:
  - swaps
  - basics
```

## Body rules (Sarraff editorial standard)

- **Education, not financial advice.** No earnings promises, no price
  predictions, no "you will profit" language. Every article page
  renders the disclaimer automatically; keep the body itself factual.
- Plain language, practical takeaways. Aim for 500–800 words, a few
  `##` headings, and a short "Key takeaways" list near the end.
- The page template renders the title as the `<h1>` — start the body
  with a paragraph, not a `#` heading.
- Persian and Russian files are real translations of the English text
  (same slug, same tags, same date), written naturally. Technical terms
  that are standard in English (DEX, TON, EVM, slippage) may stay in
  Latin script inside the translated text; Russian uses standard
  crypto terminology (обмен, ликвидность, проскальзывание, пул).

## Daily article cron

The daily article job appends new topics by:

1. Picking the next topic and slug.
2. Writing `content/articles/en/<slug>.md`,
   `content/articles/fa/<slug>.md` and
   `content/articles/ru/<slug>.md` with the frontmatter above
   (today's date, 2–3 tags, 4–6 keywords per language).
3. Running the build/deploy as usual.

No registry, index file or route list needs editing — everything is
derived from the files in these three folders.
