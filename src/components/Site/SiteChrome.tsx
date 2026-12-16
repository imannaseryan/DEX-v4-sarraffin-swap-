import Image from 'next/image';
import Link from 'next/link';
import { LANGS, LANG_NAMES, type Lang } from '@/lib/content';
import { pagePath } from '@/lib/seo';
import { UI } from '@/lib/ui';
import styles from './site.module.css';

export function JsonLd({ data }: { data: object | object[] }) {
  const items = Array.isArray(data) ? data : [data];
  return (
    <>
      {items.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }}
        />
      ))}
    </>
  );
}

type NavKey = 'swap' | 'learn' | 'ton' | 'glossary' | 'faq';

export function SiteHeader({
  lang,
  active,
  rest,
  langs,
}: {
  lang: Lang;
  active?: NavKey;
  /** current page path without lang prefix, for the language switcher */
  rest: string;
  /** languages this page exists in */
  langs: Lang[];
}) {
  const t = UI[lang];
  const items: { key: NavKey; label: string; href: string }[] = [
    { key: 'swap', label: t.swap, href: '/' },
    { key: 'learn', label: t.learn, href: pagePath(lang, 'learn') },
    { key: 'ton', label: t.ton, href: pagePath(lang, 'ton') },
    { key: 'glossary', label: t.glossary, href: pagePath(lang, 'glossary') },
    { key: 'faq', label: t.faq, href: pagePath(lang, 'faq') },
  ];
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.brand} aria-label="Sarraff home">
          <Image src="/logo.png" alt="Sarraff logo" width={40} height={40} />
          <span className={styles.brandName}>SARRAFF.in</span>
        </Link>
        <nav className={styles.nav} aria-label="Main">
          {items.map((it) => (
            <Link
              key={it.key}
              href={it.href}
              className={`${styles.navLink} ${active === it.key ? styles.navLinkActive : ''}`}
            >
              {it.label}
            </Link>
          ))}
        </nav>
        <Link href="/" className={styles.cta}>
          {t.swapCta}
        </Link>
        <div className={styles.langBar} aria-label="Language">
          {LANGS.filter((l) => langs.includes(l)).map((l) => (
            <Link
              key={l}
              href={pagePath(l, rest)}
              className={`${styles.langLink} ${l === lang ? styles.langActive : ''}`}
              hrefLang={l}
            >
              {LANG_NAMES[l]}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = UI[lang];
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div>
          <div className={styles.footerBrand}>
            <Image src="/logo.png" alt="Sarraff logo" width={36} height={36} />
            <span className={styles.brandName}>SARRAFF.in</span>
          </div>
          <p className={styles.footerBlurb}>{t.footerBlurb}</p>
        </div>
        <div>
          <div className={styles.footerColTitle}>{t.footerExplore}</div>
          <div className={styles.footerLinks}>
            <Link href="/">{t.swap}</Link>
            <Link href={pagePath(lang, 'learn')}>{t.learn}</Link>
            <Link href={pagePath(lang, 'ton')}>{t.ton}</Link>
            <Link href={pagePath(lang, 'glossary')}>{t.glossary}</Link>
            <Link href={pagePath(lang, 'faq')}>{t.faq}</Link>
          </div>
        </div>
        <div>
          <div className={styles.footerColTitle}>{t.footerEcosystem}</div>
          <div className={styles.footerLinks}>
            <a href="https://krnt.in/" target="_blank" rel="noopener noreferrer">
              KARNET — krnt.in
            </a>
            <a href="https://blockbazar.com/" target="_blank" rel="noopener noreferrer">
              BlockBazar
            </a>
            <a href="https://t.me/krntcoin" target="_blank" rel="noopener noreferrer">
              Telegram — @krntcoin
            </a>
            <a href="https://www.instagram.com/sarraff.in/" target="_blank" rel="noopener noreferrer">
              Instagram — @sarraff.in
            </a>
          </div>
        </div>
      </div>
      <div className={styles.footerBottom}>
        © 2026 Sarraff · {t.disclaimer}
      </div>
    </footer>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav className={styles.crumbs} aria-label="Breadcrumb">
      {items.map((it, i) => (
        <span key={i} style={{ display: 'inline-flex', gap: 8 }}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {it.href ? <Link href={it.href}>{it.name}</Link> : <span>{it.name}</span>}
        </span>
      ))}
    </nav>
  );
}
