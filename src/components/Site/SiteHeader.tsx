"use client";

// Subpage header — the owner's DEX menu, identical in structure and
// styling to the home header (classes imported from the HomePage CSS
// module), with live links to the DEX sections. The home page keeps its
// own header markup; this component serves /liquidity, /minting,
// /developer and any future subpage.
import { useEffect, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import homeStyles from '../HomePage/index.module.css';
import siteStyles from './site.module.css';
import ButtonFaq from '../ButtonElement/ButtonFaq';
import WalletTag from '../Wallet/WalletTag';
import { CHROME, Prefs, usePrefs, type UiLang } from './prefs';

export type SiteSection = 'home' | 'liquidity' | 'minting' | 'developer' | 'faq' | 'articles';

// Articles are discovered via the footer only (owner rule) — the header
// menu structure is unchanged, so 'articles' is not a NAV key.
type NavKey = Exclude<SiteSection, 'articles'>;

const NAV: { key: NavKey; href: string; icon: boolean }[] = [
  { key: 'home', href: '/', icon: false },
  { key: 'liquidity', href: '/liquidity/', icon: false },
  { key: 'minting', href: '/minting/', icon: true },
  { key: 'developer', href: '/developer/', icon: true },
];

export default function SiteHeader({ active, lang: forcedLang }: { active: SiteSection; lang?: UiLang }) {
  const { lang: prefLang, theme, applyLang, applyTheme } = usePrefs();
  const lang = forcedLang ?? prefLang;
  const c = CHROME[lang];

  // Localized routes (e.g. /fa/articles/…) pin the chrome language so
  // header, footer and <html lang/dir> match the page content.
  useEffect(() => {
    if (forcedLang && forcedLang !== prefLang) applyLang(forcedLang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forcedLang]);

  return (
    <div className={homeStyles.menu}>
      <Link href="/" className={homeStyles.logo} style={{ textDecoration: 'none', color: 'inherit' }}>
        <Image className={homeStyles.photo2021110817252} width={55} height={56.2} sizes="100vw" alt="" src="/logo-v2.png" />
        <b className={homeStyles.kiba}>SARRAFF.in</b>
      </Link>
      <div className={homeStyles.menu1}>
        <div className={homeStyles.logoDexfull}>
          <div className={homeStyles.logoDexfullChild} />
        </div>
        <nav className={homeStyles.menu2} aria-label="Sarraff">
          {NAV.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={
                item.key === active
                  ? homeStyles.menuItemHorizontalitem
                  : item.key === 'liquidity'
                    ? homeStyles.menuItemHorizontalitem1
                    : homeStyles.menuItemHorizontalitem2
              }
              style={{ textDecoration: 'none' }}
              aria-current={item.key === active ? 'page' : undefined}
            >
              <div className={homeStyles.title}>{c[item.key]}</div>
              {item.icon && (
                <div className={homeStyles.iconWrapper}>
                  <Image className={homeStyles.iconbase} width={16} height={16} sizes="100vw" alt="" src="/homePage/icon/base.svg" />
                </div>
              )}
            </Link>
          ))}
        </nav>
      </div>
      <div className={homeStyles.buttonFaq}>
        <Link href="/faq">
          <ButtonFaq text={c.faq} />
        </Link>
      </div>
      <div className={homeStyles.itemRight}>
        <Prefs lang={lang} theme={theme} onLang={applyLang} onTheme={applyTheme} />
        <Image className={homeStyles.iconuser} width={40} height={40} sizes="100vw" alt="" src="/homePage/icon/user.svg" />
        <WalletTag lang={lang} />
      </div>
    </div>
  );
}

const FOOTER = {
  en: {
    brand: 'Sarraff — FinTech media & DEX education',
    articles: 'Articles',
    faq: 'FAQ',
    disclaimer: 'Education, not financial advice.',
  },
  fa: {
    brand: 'صراف — رسانه فین‌تک و آموزش صرافی غیرمتمرکز',
    articles: 'مقالات',
    faq: 'پرسش‌ها',
    disclaimer: 'آموزش است، نه توصیه مالی.',
  },
  ru: {
    brand: 'Sarraff — финтех-медиа и обучение DEX',
    articles: 'Статьи',
    faq: 'Вопросы',
    disclaimer: 'Образование, а не финансовая рекомендация.',
  },
} as const;

/** Shared footer: brand line + Articles/FAQ links + disclaimer.
 *  Used by SiteShell (subpages) and the homepage (one slim row). */
export function SiteFooter({ lang: langProp }: { lang?: UiLang }) {
  const { lang: prefLang } = usePrefs();
  const lang = langProp ?? prefLang;
  const f = FOOTER[lang];
  return (
    <footer className={siteStyles.footer} lang={lang} dir={lang === 'fa' ? 'rtl' : 'ltr'}>
      <span className={siteStyles.footerBrand}>{f.brand}</span>
      <nav className={siteStyles.footerNav} aria-label="Sarraff">
        <Link href={lang === 'fa' ? '/fa/articles/' : lang === 'ru' ? '/ru/articles/' : '/articles/'} className={siteStyles.footerLink}>
          {f.articles}
        </Link>
        <Link href={lang === 'fa' ? '/fa/faq/' : lang === 'ru' ? '/ru/faq/' : '/faq/'} className={siteStyles.footerLink}>
          {f.faq}
        </Link>
      </nav>
      <span className={siteStyles.footerDisclaimer}>{f.disclaimer}</span>
    </footer>
  );
}

/** Page shell for subpages: backdrop + header + centered content column. */
export function SiteShell({ active, children, lang }: { active: SiteSection; children: ReactNode; lang?: UiLang }) {
  return (
    <div className={siteStyles.page}>
      <div className={siteStyles.bg} />
      <SiteHeader active={active} lang={lang} />
      <main className={siteStyles.main}>{children}</main>
      <SiteFooter lang={lang} />
    </div>
  );
}
