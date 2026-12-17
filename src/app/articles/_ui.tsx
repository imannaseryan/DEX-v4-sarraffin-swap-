// Shared article UI (server components) used by the EN routes
// (/articles/…), the FA routes (/fa/articles/…) and the RU routes
// (/ru/articles/…). Strings live here so prefs.tsx stays untouched;
// tag labels come from src/lib/articles.ts.

import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  articlePath,
  articlesIndexPath,
  getArticleNav,
  getTags,
  tagLabel,
  tagPath,
  type Article,
  type ArticleLang,
} from '@/lib/articles';
import { absUrl, breadcrumbLd } from '@/lib/seo';
import styles from './articles.module.css';
import { jsonLdScript } from '@/lib/jsonLd';

export const UI = {
  en: {
    eyebrow: 'Sarraff Articles',
    indexTitle: 'Learn how DEX trading works',
    indexLead:
      'Plain-language guides to token swaps, liquidity pools, wallet safety and the networks Sarraff supports. Education, not financial advice.',
    all: 'All articles',
    readMore: 'Read article',
    minRead: (n: number) => `${n} min read`,
    home: 'Home',
    articles: 'Articles',
    tagTitle: (label: string) => `Articles about ${label}`,
    tagLead: (label: string) =>
      `Sarraff guides tagged ${label} — practical DEX education in plain language.`,
    disclaimer:
      'This article is for education only and is not financial advice. Crypto assets are volatile and trading involves risk, including possible loss of funds. Do your own research before making any financial decision.',
    newer: 'Newer article',
    older: 'Older article',
    related: 'Related articles',
    indexDescription:
      'Sarraff articles: plain-language DEX education on token swaps, slippage, liquidity pools, impermanent loss, wallet safety and TON vs EVM. Education, not financial advice.',
    tagDescription: (label: string) =>
      `Sarraff articles about ${label}: practical, plain-language DEX education. Education, not financial advice.`,
  },
  fa: {
    eyebrow: 'مقالات صراف',
    indexTitle: 'یاد بگیرید معامله در صرافی غیرمتمرکز چطور کار می‌کند',
    indexLead:
      'راهنماهای ساده و روشن درباره سواپ توکن، استخر نقدینگی، امنیت کیف پول و شبکه‌هایی که صراف پشتیبانی می‌کند. آموزش است، نه توصیه مالی.',
    all: 'همه مقالات',
    readMore: 'خواندن مقاله',
    minRead: (n: number) => `${n.toLocaleString('fa-IR')} دقیقه مطالعه`,
    home: 'خانه',
    articles: 'مقالات',
    tagTitle: (label: string) => `مقالات درباره ${label}`,
    tagLead: (label: string) =>
      `راهنماهای صراف با برچسب ${label} — آموزش عملی صرافی غیرمتمرکز به زبان ساده.`,
    disclaimer:
      'این مقاله فقط برای آموزش است و توصیه مالی نیست. دارایی‌های رمزارزی پرنوسان‌اند و معامله با ریسک همراه است، از جمله احتمال از دست رفتن وجوه. پیش از هر تصمیم مالی، خودتان تحقیق کنید.',
    newer: 'مقاله جدیدتر',
    older: 'مقاله قدیمی‌تر',
    related: 'مقالات مرتبط',
    indexDescription:
      'مقالات صراف: آموزش ساده صرافی غیرمتمرکز درباره سواپ توکن، لغزش قیمت، استخر نقدینگی، زیان ناپایدار، امنیت کیف پول و TON در برابر EVM. آموزش است، نه توصیه مالی.',
    tagDescription: (label: string) =>
      `مقالات صراف درباره ${label}: آموزش عملی و ساده صرافی غیرمتمرکز. آموزش است، نه توصیه مالی.`,
  },
  ru: {
    eyebrow: 'Статьи Sarraff',
    indexTitle: 'Как работает торговля на DEX',
    indexLead:
      'Понятные руководства об обменах токенов, пулах ликвидности, безопасности кошельков и сетях, которые поддерживает Sarraff. Образование, а не финансовая рекомендация.',
    all: 'Все статьи',
    readMore: 'Читать статью',
    minRead: (n: number) => {
      const mod10 = n % 10;
      const mod100 = n % 100;
      const word = mod10 === 1 && mod100 !== 11 ? 'минута' : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? 'минуты' : 'минут';
      return `${n} ${word} чтения`;
    },
    home: 'Главная',
    articles: 'Статьи',
    tagTitle: (label: string) => `Статьи по теме «${label}»`,
    tagLead: (label: string) =>
      `Руководства Sarraff с тегом «${label}» — практическое обучение DEX простым языком.`,
    disclaimer:
      'Эта статья носит исключительно образовательный характер и не является финансовой рекомендацией. Криптоактивы волатильны, а торговля связана с риском, включая возможную потерю средств. Проведите собственное исследование перед принятием любого финансового решения.',
    newer: 'Более новая статья',
    older: 'Более ранняя статья',
    related: 'Связанные статьи',
    indexDescription:
      'Статьи Sarraff: обучение DEX простым языком — обмены токенов, проскальзывание, пулы ликвидности, непостоянные потери, безопасность кошельков и TON против EVM. Образование, а не финансовая рекомендация.',
    tagDescription: (label: string) =>
      `Статьи Sarraff по теме «${label}»: практическое обучение DEX простым языком. Образование, а не финансовая рекомендация.`,
  },
} as const;

export function formatDate(lang: ArticleLang, iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : lang === 'ru' ? 'ru-RU' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

function TagChips({ lang, active }: { lang: ArticleLang; active?: string }) {
  const t = UI[lang];
  const tags = getTags(lang);
  return (
    <nav className={styles.tagRow} aria-label={t.articles}>
      <Link
        href={articlesIndexPath(lang)}
        className={`${styles.tagChip} ${!active ? styles.tagChipActive : ''}`}
        aria-current={!active ? 'page' : undefined}
      >
        {t.all}
      </Link>
      {tags.map(({ tag, count }) => (
        <Link
          key={tag}
          href={tagPath(lang, tag)}
          className={`${styles.tagChip} ${active === tag ? styles.tagChipActive : ''}`}
          aria-current={active === tag ? 'page' : undefined}
        >
          {tagLabel(lang, tag)}
          <span className={styles.tagCount}>{lang === 'fa' ? count.toLocaleString('fa-IR') : lang === 'ru' ? count.toLocaleString('ru-RU') : count}</span>
        </Link>
      ))}
    </nav>
  );
}

function ArticleCard({ lang, article }: { lang: ArticleLang; article: Article }) {
  const t = UI[lang];
  return (
    <Link href={articlePath(lang, article.slug)} className={styles.card}>
      <div className={styles.cardMeta}>
        <time dateTime={article.date}>{formatDate(lang, article.date)}</time>
        <span aria-hidden="true">·</span>
        <span>{t.minRead(article.readingMinutes)}</span>
      </div>
      <h2 className={styles.cardTitle}>{article.title}</h2>
      <p className={styles.cardDesc}>{article.description}</p>
      <div className={styles.cardTags}>
        {article.tags.map((tag) => (
          <span key={tag} className={styles.miniTag}>
            {tagLabel(lang, tag)}
          </span>
        ))}
      </div>
      <span className={styles.readMore}>{t.readMore} {lang === 'fa' ? '←' : '→'}</span>
    </Link>
  );
}

export function IndexView({ lang, articles }: { lang: ArticleLang; articles: Article[] }) {
  const t = UI[lang];
  return (
    <div className={`${styles.wrap} ${styles.wrapWide} ${lang === 'fa' ? styles.faScope : ''}`}>
      <section className={styles.hero}>
        <span className={styles.eyebrow}>{t.eyebrow}</span>
        <h1 className={styles.heroTitle}>{t.indexTitle}</h1>
        <p className={styles.heroLead}>{t.indexLead}</p>
        <TagChips lang={lang} />
      </section>
      <div className={styles.grid}>
        {articles.map((a) => (
          <ArticleCard key={a.slug} lang={lang} article={a} />
        ))}
      </div>
    </div>
  );
}

export function TagView({
  lang,
  tag,
  articles,
}: {
  lang: ArticleLang;
  tag: string;
  articles: Article[];
}) {
  const t = UI[lang];
  const label = tagLabel(lang, tag);
  return (
    <div className={`${styles.wrap} ${styles.wrapWide} ${lang === 'fa' ? styles.faScope : ''}`}>
      <nav className={styles.breadcrumb} aria-label="breadcrumb">
        <Link href="/">{t.home}</Link>
        <span aria-hidden="true">/</span>
        <Link href={articlesIndexPath(lang)}>{t.articles}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{label}</span>
      </nav>
      <section className={styles.hero}>
        <span className={styles.eyebrow}>{t.eyebrow}</span>
        <h1 className={styles.heroTitle}>{t.tagTitle(label)}</h1>
        <p className={styles.heroLead}>{t.tagLead(label)}</p>
        <TagChips lang={lang} active={tag} />
      </section>
      <div className={styles.grid}>
        {articles.map((a) => (
          <ArticleCard key={a.slug} lang={lang} article={a} />
        ))}
      </div>
    </div>
  );
}

export function ArticleView({ lang, article }: { lang: ArticleLang; article: Article }) {
  const t = UI[lang];
  const { newer, older, related } = getArticleNav(lang, article.slug);
  return (
    <div className={`${styles.wrap} ${lang === 'fa' ? styles.faScope : ''}`}>
      <nav className={styles.breadcrumb} aria-label="breadcrumb">
        <Link href="/">{t.home}</Link>
        <span aria-hidden="true">/</span>
        <Link href={articlesIndexPath(lang)}>{t.articles}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{article.title}</span>
      </nav>

      <article className={styles.articleCard}>
        <h1 className={styles.articleTitle}>{article.title}</h1>
        <p className={styles.articleLead}>{article.description}</p>
        <div className={styles.articleMeta}>
          <time dateTime={article.date}>{formatDate(lang, article.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{t.minRead(article.readingMinutes)}</span>
          <span className={styles.metaTags}>
            {article.tags.map((tag) => (
              <Link key={tag} href={tagPath(lang, tag)} className={styles.metaTag}>
                {tagLabel(lang, tag)}
              </Link>
            ))}
          </span>
        </div>

        <div className={styles.prose} dangerouslySetInnerHTML={{ __html: article.html }} />

        <p className={styles.disclaimer}>{t.disclaimer}</p>
      </article>

      {(newer || older) && (
        <nav className={styles.prevNext} aria-label={t.articles}>
          {older ? (
            <Link href={articlePath(lang, older.slug)} className={styles.navCard}>
              <span className={styles.navLabel}>{t.older}</span>
              <span className={styles.navTitle}>{older.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {newer ? (
            <Link href={articlePath(lang, newer.slug)} className={`${styles.navCard} ${styles.navCardNext}`}>
              <span className={styles.navLabel}>{t.newer}</span>
              <span className={styles.navTitle}>{newer.title}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}

      {related.length > 0 && (
        <section className={styles.related}>
          <h2 className={styles.relatedTitle}>{t.related}</h2>
          <div className={styles.relatedGrid}>
            {related.map((a) => (
              <Link key={a.slug} href={articlePath(lang, a.slug)} className={styles.relatedCard}>
                <span className={styles.relatedCardMeta}>
                  <time dateTime={a.date}>{formatDate(lang, a.date)}</time>
                </span>
                <span className={styles.relatedCardTitle}>{a.title}</span>
                <span className={styles.cardTags}>
                  {a.tags.map((tag) => (
                    <span key={tag} className={styles.miniTag}>
                      {tagLabel(lang, tag)}
                    </span>
                  ))}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/** RTL wrapper for FA routes so content is correct even before the
 *  pre-paint script flips <html dir> (and for crawlers). */
export function FaWrap({ children }: { children: ReactNode }) {
  return (
    <div lang="fa" dir="rtl">
      {children}
    </div>
  );
}

/** Language wrapper for RU routes so crawlers and the pre-paint moment
 *  see lang="ru" on the article content itself. */
export function RuWrap({ children }: { children: ReactNode }) {
  return (
    <div lang="ru" dir="ltr">
      {children}
    </div>
  );
}

// ---------- JSON-LD ----------

export function articleLd(lang: ArticleLang, article: Article) {
  const url = absUrl(articlePath(lang, article.slug));
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    datePublished: article.date,
    dateModified: article.date,
    inLanguage: lang,
    keywords: article.keywords.join(', '),
    articleSection: article.tags.map((tag) => tagLabel(lang, tag)),
    wordCount: article.wordCount,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: { '@type': 'Organization', name: 'Sarraff', url: 'https://sarraff.in/' },
    publisher: {
      '@type': 'Organization',
      name: 'Sarraff',
      url: 'https://sarraff.in/',
      logo: { '@type': 'ImageObject', url: 'https://sarraff.in/logo-v2.png' },
    },
  };
}

export function collectionLd(lang: ArticleLang, articles: Article[], tag?: string) {
  const t = UI[lang];
  const label = tag ? tagLabel(lang, tag) : undefined;
  const url = absUrl(tag ? tagPath(lang, tag) : articlesIndexPath(lang));
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: label ? t.tagTitle(label) : `${t.articles} — Sarraff`,
    description: label ? t.tagDescription(label) : t.indexDescription,
    url,
    inLanguage: lang,
    isPartOf: { '@type': 'WebSite', name: 'Sarraff', url: 'https://sarraff.in/' },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: articles.length,
      itemListElement: articles.map((a, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: absUrl(articlePath(lang, a.slug)),
        name: a.title,
      })),
    },
  };
}

export function indexBreadcrumbLd(lang: ArticleLang) {
  const t = UI[lang];
  return breadcrumbLd([
    { name: t.home, url: absUrl('/') },
    { name: t.articles, url: absUrl(articlesIndexPath(lang)) },
  ]);
}

export function tagBreadcrumbLd(lang: ArticleLang, tag: string) {
  const t = UI[lang];
  return breadcrumbLd([
    { name: t.home, url: absUrl('/') },
    { name: t.articles, url: absUrl(articlesIndexPath(lang)) },
    { name: tagLabel(lang, tag), url: absUrl(tagPath(lang, tag)) },
  ]);
}

export function articleBreadcrumbLd(lang: ArticleLang, article: Article) {
  const t = UI[lang];
  return breadcrumbLd([
    { name: t.home, url: absUrl('/') },
    { name: t.articles, url: absUrl(articlesIndexPath(lang)) },
    { name: article.title, url: absUrl(articlePath(lang, article.slug)) },
  ]);
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdScript(data) }}
    />
  );
}
