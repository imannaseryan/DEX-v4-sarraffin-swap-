"use client";

// FAQ accordion (owner's original structure: title, question cards,
// Home button) fed by src/lib/faq.ts. One component serves /faq/ (EN),
// /fa/faq/ and /ru/faq/; the route pins the language, and the language
// links under the title move between the three routes.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ButtonFaq from '@/components/ButtonElement/ButtonFaq';
import { FAQ, FAQ_LANGS, faqPath, type FaqLang } from '@/lib/faq';
import styles from './index.module.css';

const LANG_LABELS: Record<FaqLang, string> = {
  en: 'English',
  fa: 'فارسی',
  ru: 'Русский',
};

export default function FaqClient({ lang }: { lang: FaqLang }) {
  const c = FAQ[lang];
  const [openId, setOpenId] = useState<string | null>(null);

  // Pin <html lang/dir> + the stored site language to this route's
  // language (same behaviour as SiteHeader's forcedLang on article
  // routes), so the home page and chrome follow the FAQ language.
  useEffect(() => {
    const d = document.documentElement;
    d.lang = lang;
    d.dir = lang === 'fa' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem('sarraff-lang', lang);
    } catch {
      /* storage unavailable */
    }
  }, [lang]);

  const toggleFaq = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className={styles.faqContainer} lang={lang} dir={lang === 'fa' ? 'rtl' : 'ltr'}>
      <h1 className={styles.faqTitle}>{c.title}</h1>
      <p className={styles.faqLead}>{c.lead}</p>
      <nav className={styles.faqLangNav} aria-label="Language">
        {FAQ_LANGS.map((l) => (
          <Link
            key={l}
            href={faqPath(l)}
            lang={l}
            aria-current={l === lang ? 'page' : undefined}
            className={`${styles.faqLangLink} ${l === lang ? styles.faqLangLinkActive : ''}`}
          >
            {LANG_LABELS[l]}
          </Link>
        ))}
      </nav>
      {c.sections.map((section) => (
        <section key={section.id} className={styles.faqSection} aria-label={section.title}>
          <h2 className={styles.faqSectionTitle}>{section.title}</h2>
          <div className={styles.faqList}>
            {section.items.map((item) => {
              const open = openId === item.id;
              return (
                <div key={item.id} className={styles.faqItem} id={`q-${item.id}`}>
                  <button
                    className={styles.faqQuestion}
                    onClick={() => toggleFaq(item.id)}
                    aria-expanded={open}
                    aria-controls={`a-${item.id}`}
                  >
                    <span>{item.q}</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      width="24"
                      height="24"
                      className={`${styles.faqIcon} ${open ? styles.open : ''}`}
                      aria-hidden="true"
                    >
                      <path fill="none" d="M0 0h24v24H0z" />
                      <path d="M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z" />
                    </svg>
                  </button>
                  <div id={`a-${item.id}`} className={`${styles.faqAnswer} ${open ? styles.open : ''}`}>
                    <div className={styles.faqAnswerContent}>
                      {item.a.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                      {item.links && item.links.length > 0 && (
                        <p className={styles.faqLinks}>
                          {item.links.map((link) =>
                            link.href.startsWith('http') || link.href.startsWith('mailto:') ? (
                              <a key={link.href} href={link.href} className={styles.faqLink}>
                                {link.label}
                              </a>
                            ) : (
                              <Link key={link.href} href={link.href} className={styles.faqLink}>
                                {link.label}
                              </Link>
                            ),
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <div className={styles.buttonfaq}>
        <Link href="/">
          <ButtonFaq text={c.homeLabel} />
        </Link>
      </div>
    </div>
  );
}
