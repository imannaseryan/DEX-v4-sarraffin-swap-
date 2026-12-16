import fs from 'fs';
import path from 'path';
import { marked } from 'marked';

export const LANGS = ['en', 'fa', 'ru', 'ar', 'es'] as const;
export type Lang = (typeof LANGS)[number];
export const RTL_LANGS: Lang[] = ['fa', 'ar'];

export const LANG_NAMES: Record<Lang, string> = {
  en: 'English',
  fa: 'فارسی',
  ru: 'Русский',
  ar: 'العربية',
  es: 'Español',
};

const CONTENT_DIR = path.join(process.cwd(), 'content');

export interface ArticleMeta {
  slug: string;
  lang: Lang;
  title: string;
  description: string;
  category: string;
  date: string;
  ogImage: string;
}

export interface Article extends ArticleMeta {
  bodyMd: string;
  html: string;
  faqs: { question: string; answer: string }[];
  howToSteps: { name: string; text: string }[];
  relatedSlugs: string[];
  glossaryTerms: { label: string; anchor: string }[];
  availableLangs: Lang[];
}

function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"|"$/g, '');
  }
  return { data, body: m[2] };
}

function slugFromFrontmatter(fmSlug: string | undefined, file: string): string {
  const base = file.replace(/\.md$/, '');
  if (!fmSlug) return base;
  return fmSlug.split('/').filter(Boolean).pop() || base;
}

export function listArticleSlugs(lang: Lang): string[] {
  const dir = path.join(CONTENT_DIR, 'articles', lang);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, '')).sort();
}

export function articleExists(lang: Lang, slug: string): boolean {
  return fs.existsSync(path.join(CONTENT_DIR, 'articles', lang, `${slug}.md`));
}

export function availableLangsForSlug(slug: string): Lang[] {
  return LANGS.filter((l) => articleExists(l, slug));
}

function readArticleFile(lang: Lang, slug: string): { meta: ArticleMeta; body: string } | null {
  const file = path.join(CONTENT_DIR, 'articles', lang, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const { data, body } = parseFrontmatter(fs.readFileSync(file, 'utf8'));
  return {
    meta: {
      slug: slugFromFrontmatter(data.slug, `${slug}.md`),
      lang,
      title: data.title || slug,
      description: data.description || '',
      category: data.category || 'Crypto Education',
      date: data.date || '2026-12-16',
      ogImage: data.og_image || `/assets/og/${slug}.jpg`,
    },
    body,
  };
}

export function getArticleMetas(lang: Lang): ArticleMeta[] {
  return listArticleSlugs(lang)
    .map((s) => readArticleFile(lang, s)?.meta)
    .filter((m): m is ArticleMeta => !!m)
    .sort((a, b) => b.date.localeCompare(a.date));
}

function stripMd(s: string): string {
  return s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractFaqs(body: string): { question: string; answer: string }[] {
  const idx = body.search(/^## FAQ\s*$/m);
  if (idx < 0) return [];
  const section = body.slice(idx).split(/^## /m)[1] || '';
  const faqs: { question: string; answer: string }[] = [];
  const parts = section.split(/^### /m).slice(1);
  for (const p of parts) {
    const nl = p.indexOf('\n');
    if (nl < 0) continue;
    const question = stripMd(p.slice(0, nl));
    const answer = stripMd(p.slice(nl + 1).split(/^## /m)[0]);
    if (question && answer) faqs.push({ question, answer });
  }
  return faqs;
}

const HOWTO_SLUGS = new Set(['self-custody-checklist-2026-hacks', '60-second-token-check', 'your-first-safe-trade']);

function extractHowTo(slug: string, body: string): { name: string; text: string }[] {
  if (!HOWTO_SLUGS.has(slug)) return [];
  // Pattern A: "## Step N: name" or "## Seconds X–Y: name" headings.
  const headingSteps: { name: string; text: string }[] = [];
  const hre = /^## (?:Step \d+|Seconds [\d–-]+):\s*(.+)$/gm;
  let hm: RegExpExecArray | null;
  const heads: { name: string; start: number; end: number }[] = [];
  while ((hm = hre.exec(body)) !== null) {
    heads.push({ name: stripMd(hm[1]), start: hm.index, end: hm.index + hm[0].length });
  }
  heads.forEach((h, i) => {
    const slice = body.slice(h.end, heads[i + 1]?.start ?? body.length).split(/^## /m)[0];
    const firstPara = slice.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)[0] || '';
    headingSteps.push({ name: h.name, text: stripMd(firstPara) || h.name });
  });
  if (headingSteps.length >= 3) return headingSteps;
  // Pattern B: numbered checklist items; name = first sentence.
  const steps: { name: string; text: string }[] = [];
  const re = /^\d+\.\s+([\s\S]*?)(?=^\d+\.\s+|^## |\s*$)/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null && steps.length < 12) {
    const text = stripMd(m[1]);
    if (!text) continue;
    const firstSentence = text.split(/(?<=[.!?])\s/)[0];
    steps.push({ name: firstSentence.length > 90 ? firstSentence.slice(0, 87) + '…' : firstSentence, text });
  }
  return steps.length >= 3 ? steps : [];
}

function rewriteLinks(html: string, lang: Lang): string {
  if (lang === 'en') return html;
  return html.replace(/href="\/([a-z0-9\-/]+)"/gi, (full, p1: string) => {
    const seg = p1.split('/').filter(Boolean);
    if (seg[0] === 'learn' && seg[1] && articleExists(lang, seg[1])) return `href="/${lang}/${p1}"`;
    if (seg[0] === 'glossary') return `href="/${lang}/${p1}"`;
    if (seg[0] === 'faq') return `href="/${lang}/${p1}"`;
    if (seg[0] === 'swap') return `href="/${lang}/${p1}"`;
    return full;
  });
}

export function renderMarkdown(md: string, lang: Lang): string {
  const html = marked.parse(md, { async: false }) as string;
  return rewriteLinks(html, lang);
}

export function getArticle(lang: Lang, slug: string): Article | null {
  const found = readArticleFile(lang, slug);
  if (!found) return null;
  const { meta, body } = found;
  const related = new Set<string>();
  for (const m of body.matchAll(/\]\((?:\/[a-z]{2})?\/learn\/([a-z0-9-]+)\/?\)/g)) {
    if (m[1] !== slug && articleExists(lang, m[1])) related.add(m[1]);
  }
  const terms: { label: string; anchor: string }[] = [];
  for (const m of body.matchAll(/\[([^\]]+)\]\((?:\/[a-z]{2})?\/glossary\/?#(term-(?:[^()]|\([^()]*\))+)\)/g)) {
    terms.push({ label: m[1], anchor: m[2] });
  }
  return {
    ...meta,
    bodyMd: body,
    html: renderMarkdown(body, lang),
    faqs: extractFaqs(body),
    howToSteps: extractHowTo(slug, body),
    relatedSlugs: [...related].slice(0, 4),
    glossaryTerms: terms,
    availableLangs: availableLangsForSlug(slug),
  };
}

// ---------- Glossary ----------

export interface GlossaryTerm {
  name: string;
  anchor: string;
  html: string;
  text: string;
}

function termAnchor(enName: string): string {
  return 'term-' + enName.toLowerCase().replace(/\s+/g, '-');
}

function parseGlossary(lang: Lang): { title: string; description: string; introHtml: string; terms: { name: string; body: string }[] } {
  const file = path.join(CONTENT_DIR, 'glossary', `${lang}.md`);
  const { data, body } = parseFrontmatter(fs.readFileSync(file, 'utf8'));
  const chunks = body.split(/^## /m);
  const intro = chunks[0] || '';
  const terms = chunks.slice(1).map((c) => {
    const nl = c.indexOf('\n');
    return { name: c.slice(0, nl).trim(), body: c.slice(nl + 1).trim() };
  });
  return {
    title: data.title || 'Glossary',
    description: data.description || '',
    introHtml: renderMarkdown(intro, lang),
    terms,
  };
}

export function getGlossary(lang: Lang): { title: string; description: string; introHtml: string; terms: GlossaryTerm[] } {
  const en = parseGlossary('en');
  const local = parseGlossary(lang);
  const terms = local.terms.map((t, i) => ({
    name: t.name,
    anchor: termAnchor(en.terms[i]?.name || t.name),
    html: renderMarkdown(t.body, lang),
    text: stripMd(t.body),
  }));
  return { title: local.title, description: local.description, introHtml: local.introHtml, terms };
}

// ---------- FAQ additions ----------

export interface FaqItem {
  question: string;
  answerHtml: string;
  answerText: string;
  learnMore?: string;
}

export function getFaqAdditions(lang: Lang): FaqItem[] {
  const file = path.join(CONTENT_DIR, `faq-additions-${lang}.md`);
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, 'utf8');
  const items: FaqItem[] = [];
  for (const chunk of raw.split(/^## /m).slice(1)) {
    const nl = chunk.indexOf('\n');
    if (nl < 0) continue;
    const question = chunk.slice(0, nl).trim();
    let answer = chunk.slice(nl + 1).trim();
    let learnMore: string | undefined;
    const lm = answer.match(/Learn more:\s*(\/\S+)/);
    if (lm) {
      learnMore = lm[1];
      answer = answer.replace(/Learn more:\s*\/\S+/, '').trim();
    }
    if (question && answer) {
      items.push({ question, answerHtml: renderMarkdown(answer, lang), answerText: stripMd(answer), learnMore });
    }
  }
  return items;
}
