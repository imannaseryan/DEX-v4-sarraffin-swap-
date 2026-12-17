// Sarraff articles loader — build-time only (fs). Articles live as
// Markdown files under content/articles/<lang>/<slug>.md with YAML-style
// frontmatter. Dropping a new .md file into each language directory is
// enough to publish: routes, tag pages and the sitemap are all derived
// from these files (see content/articles/README.md).

import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import type { Lang } from './content';

// Articles are published autonomously (daily-article pipeline), so the
// markdown renderer must never pass raw HTML through: a compromised or
// prompt-injected article would otherwise become stored XSS on
// sarraff.in. Raw HTML tokens are escaped to inert text, and link /
// image targets are restricted to safe schemes.
const SAFE_HREF = /^(https?:|mailto:|\/|#|\.)/i;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

marked.use({
  renderer: {
    html({ text }: { text: string }) {
      return escapeHtml(text);
    },
    link({ href, title, tokens }: { href: string; title?: string | null; tokens: unknown[] }) {
      const text = this.parser.parseInline(tokens as never);
      if (!SAFE_HREF.test(href.trim())) return text;
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
      const external = /^https?:/i.test(href) && !href.includes('sarraff.in');
      const rel = external ? ' rel="noopener noreferrer"' : '';
      return `<a href="${escapeHtml(href)}"${titleAttr}${rel}>${text}</a>`;
    },
    image({ href, title, text }: { href: string; title?: string | null; text: string }) {
      if (!/^https:\/\//i.test(href.trim()) && !href.startsWith('/')) return escapeHtml(text);
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
      return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}"${titleAttr} loading="lazy" />`;
    },
  },
});

export type ArticleLang = 'en' | 'fa' | 'ru';

export const ARTICLE_LANGS: ArticleLang[] = ['en', 'fa', 'ru'];

export interface ArticleMeta {
  slug: string;
  lang: ArticleLang;
  title: string;
  description: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  tags: string[];
  keywords: string[];
  wordCount: number;
  readingMinutes: number;
}

export interface Article extends ArticleMeta {
  /** Raw markdown body (frontmatter stripped). */
  body: string;
  /** Rendered HTML for the body. */
  html: string;
}

const CONTENT_ROOT = path.join(process.cwd(), 'content', 'articles');

function parseList(value: string): string[] {
  const inner = value.replace(/^\[/, '').replace(/\]$/, '');
  return inner
    .split(',')
    .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean);
}

function parseFrontmatter(raw: string): { data: Record<string, string | string[]>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: raw };
  const data: Record<string, string | string[]> = {};
  let currentKey: string | null = null;
  for (const line of match[1].split(/\r?\n/)) {
    const listItem = line.match(/^\s+-\s+(.*)$/);
    if (listItem && currentKey) {
      const prev = data[currentKey];
      const item = listItem[1].trim().replace(/^['"]|['"]$/g, '');
      data[currentKey] = Array.isArray(prev) ? [...prev, item] : [item];
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, rawValue] = kv;
    currentKey = key;
    const value = rawValue.trim();
    if (value.startsWith('[')) {
      data[key] = parseList(value);
    } else if (value === '') {
      data[key] = [];
    } else {
      data[key] = value.replace(/^['"]|['"]$/g, '');
    }
  }
  return { data, body: raw.slice(match[0].length) };
}

function asString(v: string | string[] | undefined, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}

function asList(v: string | string[] | undefined): string[] {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string' && v) return parseList(v);
  return [];
}

function countWords(text: string): number {
  return text
    .replace(/[#>*`_[\]()!-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
}

function readArticleFile(lang: ArticleLang, slug: string): Article {
  const file = path.join(CONTENT_ROOT, lang, `${slug}.md`);
  const raw = fs.readFileSync(file, 'utf8');
  const { data, body } = parseFrontmatter(raw);
  const wordCount = countWords(body);
  const html = marked.parse(body, { async: false }) as string;
  return {
    slug,
    lang,
    title: asString(data.title, slug),
    description: asString(data.description),
    date: asString(data.date, '2026-12-16'),
    tags: asList(data.tags),
    keywords: asList(data.keywords),
    wordCount,
    readingMinutes: Math.max(1, Math.round(wordCount / 200)),
    body,
    html,
  };
}

const cache = new Map<ArticleLang, Article[]>();

/** All articles for a language, newest first. */
export function getArticles(lang: ArticleLang): Article[] {
  const hit = cache.get(lang);
  if (hit) return hit;
  const dir = path.join(CONTENT_ROOT, lang);
  const slugs = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''));
  const articles = slugs
    .map((slug) => readArticleFile(lang, slug))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
  cache.set(lang, articles);
  return articles;
}

export function getArticle(lang: ArticleLang, slug: string): Article | undefined {
  return getArticles(lang).find((a) => a.slug === slug);
}

/** Sorted tag slugs with article counts for a language. */
export function getTags(lang: ArticleLang): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const a of getArticles(lang)) {
    for (const t of a.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getArticlesByTag(lang: ArticleLang, tag: string): Article[] {
  return getArticles(lang).filter((a) => a.tags.includes(tag));
}

/** Neighbours in date order plus tag-related picks for an article page. */
export function getArticleNav(lang: ArticleLang, slug: string) {
  const all = getArticles(lang);
  const i = all.findIndex((a) => a.slug === slug);
  const current = all[i];
  const newer = i > 0 ? all[i - 1] : undefined;
  const older = i >= 0 && i < all.length - 1 ? all[i + 1] : undefined;
  const related = current
    ? all
        .filter((a) => a.slug !== slug && a.tags.some((t) => current.tags.includes(t)))
        .slice(0, 3)
    : [];
  return { newer, older, related };
}

/** Languages (of ARTICLE_LANGS) in which this slug exists — for hreflang. */
export function articleLangs(slug: string): Lang[] {
  return ARTICLE_LANGS.filter((l) => getArticles(l).some((a) => a.slug === slug));
}

export function articlePath(lang: ArticleLang, slug: string): string {
  return lang === 'en' ? `/articles/${slug}/` : `/${lang}/articles/${slug}/`;
}

export function articlesIndexPath(lang: ArticleLang): string {
  return lang === 'en' ? '/articles/' : `/${lang}/articles/`;
}

export function tagPath(lang: ArticleLang, tag: string): string {
  return lang === 'en' ? `/articles/tag/${tag}/` : `/${lang}/articles/tag/${tag}/`;
}

export const TAG_LABELS: Record<ArticleLang, Record<string, string>> = {
  en: {
    basics: 'Basics',
    swaps: 'Swaps',
    liquidity: 'Liquidity',
    risk: 'Risk',
    safety: 'Safety',
    wallets: 'Wallets',
    ton: 'TON',
    evm: 'EVM',
  },
  fa: {
    basics: 'مبانی',
    swaps: 'سواپ',
    liquidity: 'نقدینگی',
    risk: 'ریسک',
    safety: 'امنیت',
    wallets: 'کیف پول',
    ton: 'TON',
    evm: 'EVM',
  },
  ru: {
    basics: 'Основы',
    swaps: 'Обмены',
    liquidity: 'Ликвидность',
    risk: 'Риски',
    safety: 'Безопасность',
    wallets: 'Кошельки',
    ton: 'TON',
    evm: 'EVM',
  },
};

export function tagLabel(lang: ArticleLang, tag: string): string {
  return TAG_LABELS[lang][tag] ?? tag;
}
