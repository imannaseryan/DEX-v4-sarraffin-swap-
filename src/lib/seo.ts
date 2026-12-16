import type { Metadata } from 'next';
import { LANGS, type Lang } from './content';

export const SITE_URL = 'https://sarraff.in';
export const SITE_NAME = 'Sarraff';
export const IS_PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === '1';

export const OG_LOCALE: Record<Lang, string> = {
  en: 'en_US',
  fa: 'fa_IR',
  ru: 'ru_RU',
  ar: 'ar_EG',
  es: 'es_ES',
};

export function langPrefix(lang: Lang): string {
  return lang === 'en' ? '' : `/${lang}`;
}

/** Canonical path for a localized page, e.g. articlePath('fa','what-is-a-dex') -> /fa/learn/what-is-a-dex/ */
export function pagePath(lang: Lang, rest: string): string {
  const clean = rest.replace(/^\/+|\/+$/g, '');
  return clean ? `${langPrefix(lang)}/${clean}/` : `${langPrefix(lang)}/`;
}

export function absUrl(p: string): string {
  return `${SITE_URL}${p.startsWith('/') ? p : `/${p}`}`;
}

/** hreflang alternates for a page that exists in `langs` (rest = path without lang prefix). */
export function alternates(rest: string, langs: Lang[]): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const l of langs) languages[l] = absUrl(pagePath(l, rest));
  languages['x-default'] = absUrl(pagePath('en', rest));
  return { languages };
}

export function pageMetadata(opts: {
  lang: Lang;
  rest: string;
  title: string;
  description: string;
  langs: Lang[];
  ogImage?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
}): Metadata {
  const canonical = absUrl(pagePath(opts.lang, opts.rest));
  const ogImage = opts.ogImage ? absUrl(opts.ogImage) : undefined;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical, ...alternates(opts.rest, opts.langs) },
    openGraph: {
      title: `${opts.title} — ${SITE_NAME}`,
      description: opts.description,
      url: canonical,
      siteName: SITE_NAME,
      locale: OG_LOCALE[opts.lang],
      type: opts.type || 'website',
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
      ...(ogImage ? { images: [{ url: ogImage, width: 1200, height: 630 }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${opts.title} — ${SITE_NAME}`,
      description: opts.description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    ...(IS_PREVIEW ? { robots: { index: false, follow: false } } : {}),
  };
}

// ---------- JSON-LD builders ----------

export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Sarraff',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/logo.png`,
    description:
      'Sarraff is a global FinTech media and crypto-education brand in the KARNET ecosystem, with a non-custodial KRNT/WBNB swap interface on BNB Chain. Education, not financial advice.',
    sameAs: [
      'https://www.instagram.com/sarraff.in/',
      'https://t.me/krntcoin',
      'https://krnt.in/',
      'https://blockbazar.com/',
    ],
  };
}

export function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Sarraff',
    url: `${SITE_URL}/`,
    inLanguage: [...LANGS],
    publisher: { '@type': 'Organization', name: 'Sarraff', url: `${SITE_URL}/` },
  };
}

export function breadcrumbLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

export function articleLd(a: {
  title: string;
  description: string;
  date: string;
  lang: Lang;
  canonical: string;
  ogImage: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    dateModified: a.date,
    inLanguage: a.lang,
    image: absUrl(a.ogImage),
    author: { '@type': 'Organization', name: 'Sarraff' },
    publisher: { '@type': 'Organization', name: 'Sarraff', url: `${SITE_URL}/` },
    mainEntityOfPage: a.canonical,
  };
}

export function faqLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

export function howToLd(name: string, steps: { name: string; text: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name,
    step: steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };
}

export function definedTermSetLd(lang: Lang, canonical: string, terms: { name: string; text: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: 'Sarraff Crypto Glossary',
    url: canonical,
    inLanguage: lang,
    hasDefinedTerm: terms.map((t) => ({
      '@type': 'DefinedTerm',
      name: t.name,
      description: t.text,
      inDefinedTermSet: canonical,
    })),
  };
}
