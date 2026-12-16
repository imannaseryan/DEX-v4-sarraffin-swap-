import Image from 'next/image';
import Link from 'next/link';
import {
  getArticle,
  getArticleMetas,
  getFaqAdditions,
  getGlossary,
  LANGS,
  type Lang,
} from '@/lib/content';
import { BASE_FAQS } from '@/lib/faqData';
import {
  absUrl,
  articleLd,
  breadcrumbLd,
  definedTermSetLd,
  faqLd,
  howToLd,
  pagePath,
} from '@/lib/seo';
import { DEXSCREENER_URL, JETTON_URL, POOL_URL, TON_CONTENT } from '@/lib/tonContent';
import { UI } from '@/lib/ui';
import { Breadcrumbs, JsonLd, SiteFooter, SiteHeader } from './SiteChrome';
import FaqAccordion from './FaqAccordion';
import styles from './site.module.css';

function mdInline(s: string): string {
  return s
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function ArticleCard({ lang, slug }: { lang: Lang; slug: string }) {
  const meta = getArticleMetas(lang).find((m) => m.slug === slug);
  if (!meta) return null;
  const t = UI[lang];
  return (
    <Link href={pagePath(lang, `learn/${slug}`)} className={styles.card}>
      <Image
        src={meta.ogImage}
        alt={meta.title}
        width={1200}
        height={630}
        className={styles.cardImg}
      />
      <div className={styles.cardBody}>
        <div className={styles.cardMeta}>
          {t.pillars[meta.category] || meta.category} · {meta.date}
        </div>
        <div className={styles.cardTitle}>{meta.title}</div>
        <div className={styles.cardDesc}>{meta.description}</div>
        <div className={styles.cardCta}>{t.readGuide} →</div>
      </div>
    </Link>
  );
}

export function LearnHubView({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const metas = getArticleMetas(lang);
  const pillars = [...new Set(metas.map((m) => m.category))];
  const canonical = absUrl(pagePath(lang, 'learn'));
  return (
    <div className={styles.shell}>
      <JsonLd
        data={breadcrumbLd([
          { name: 'Sarraff', url: 'https://sarraff.in/' },
          { name: t.learn, url: canonical },
        ])}
      />
      <SiteHeader lang={lang} active="learn" rest="learn" langs={[...LANGS]} />
      <main className={styles.main}>
        <Breadcrumbs items={[{ name: 'Sarraff', href: '/' }, { name: t.learn }]} />
        <h1 className={styles.pageTitle}>{t.learnTitle}</h1>
        <p className={styles.pageIntro}>{t.learnIntro}</p>
        {pillars.map((p) => (
          <section key={p} id={p.toLowerCase().replace(/[^a-z0-9]+/g, '-')}>
            <h2 className={styles.pillarTitle}>{t.pillars[p] || p}</h2>
            <div className={styles.cardGrid}>
              {metas
                .filter((m) => m.category === p)
                .map((m) => (
                  <ArticleCard key={m.slug} lang={lang} slug={m.slug} />
                ))}
            </div>
          </section>
        ))}
        <div className={styles.disclaimer}>{t.disclaimer}</div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}

export function ArticleView({ lang, slug }: { lang: Lang; slug: string }) {
  const article = getArticle(lang, slug);
  if (!article) return null;
  const t = UI[lang];
  const canonical = absUrl(pagePath(lang, `learn/${slug}`));
  const lds: object[] = [
    articleLd({
      title: article.title,
      description: article.description,
      date: article.date,
      lang,
      canonical,
      ogImage: article.ogImage,
    }),
    breadcrumbLd([
      { name: 'Sarraff', url: 'https://sarraff.in/' },
      { name: t.learn, url: absUrl(pagePath(lang, 'learn')) },
      { name: article.title, url: canonical },
    ]),
  ];
  if (article.faqs.length) lds.push(faqLd(article.faqs));
  if (article.howToSteps.length) lds.push(howToLd(article.title, article.howToSteps));
  return (
    <div className={styles.shell}>
      <JsonLd data={lds} />
      <SiteHeader lang={lang} active="learn" rest={`learn/${slug}`} langs={article.availableLangs} />
      <main className={styles.main}>
        <Breadcrumbs
          items={[
            { name: 'Sarraff', href: '/' },
            { name: t.learn, href: pagePath(lang, 'learn') },
            { name: article.title },
          ]}
        />
        <article className={styles.articleWrap}>
          <span className={styles.chip}>{t.pillars[article.category] || article.category}</span>
          <h1 className={styles.pageTitle} style={{ marginTop: 14 }}>
            {article.title}
          </h1>
          <div className={styles.articleMeta}>
            Sarraff Learn · {article.date}
          </div>
          <Image
            src={article.ogImage}
            alt={article.title}
            width={1200}
            height={630}
            className={styles.heroImg}
            priority
          />
          <div className={styles.prose} dangerouslySetInnerHTML={{ __html: article.html }} />
          {article.glossaryTerms.length > 0 && (
            <>
              <h2 className={styles.sectionTitle}>{t.keyTerms}</h2>
              <div className={styles.termChips}>
                {article.glossaryTerms.map((term) => (
                  <Link
                    key={term.anchor}
                    href={`${pagePath(lang, 'glossary')}#${term.anchor}`}
                    className={styles.termChip}
                  >
                    {term.label}
                  </Link>
                ))}
              </div>
            </>
          )}
          <div className={styles.disclaimer}>{t.disclaimer}</div>
        </article>
        {article.relatedSlugs.length > 0 && (
          <>
            <h2 className={styles.sectionTitle}>{t.relatedGuides}</h2>
            <div className={styles.cardGrid}>
              {article.relatedSlugs.map((s) => (
                <ArticleCard key={s} lang={lang} slug={s} />
              ))}
            </div>
          </>
        )}
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}

export function GlossaryView({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const g = getGlossary(lang);
  const canonical = absUrl(pagePath(lang, 'glossary'));
  return (
    <div className={styles.shell}>
      <JsonLd
        data={[
          definedTermSetLd(
            lang,
            canonical,
            g.terms.map((x) => ({ name: x.name, text: x.text })),
          ),
          breadcrumbLd([
            { name: 'Sarraff', url: 'https://sarraff.in/' },
            { name: t.glossary, url: canonical },
          ]),
        ]}
      />
      <SiteHeader lang={lang} active="glossary" rest="glossary" langs={[...LANGS]} />
      <main className={styles.main}>
        <Breadcrumbs items={[{ name: 'Sarraff', href: '/' }, { name: t.glossary }]} />
        <div className={styles.articleWrap}>
          <h1 className={styles.pageTitle}>{g.title}</h1>
          <div className={styles.prose} dangerouslySetInnerHTML={{ __html: g.introHtml }} />
          <div style={{ marginTop: 28 }}>
            {g.terms.map((term) => (
              <section key={term.anchor} id={term.anchor} className={styles.glossaryTerm}>
                <h2>{term.name}</h2>
                <div className={styles.prose} dangerouslySetInnerHTML={{ __html: term.html }} />
              </section>
            ))}
          </div>
          <div className={styles.disclaimer}>{t.disclaimer}</div>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}

export function FaqView({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const canonical = absUrl(pagePath(lang, 'faq'));
  const additions = getFaqAdditions(lang);
  const items = [
    ...BASE_FAQS[lang].map((f) => ({
      question: f.question,
      answerHtml: `<p>${f.answer}</p>`,
      answerText: f.answer,
      learnMore: undefined as string | undefined,
    })),
    ...additions.map((a) => ({
      question: a.question,
      answerHtml: a.answerHtml,
      answerText: a.answerText,
      learnMore: a.learnMore,
    })),
  ];
  return (
    <div className={styles.shell}>
      <JsonLd
        data={[
          faqLd(items.map((i) => ({ question: i.question, answer: i.answerText }))),
          breadcrumbLd([
            { name: 'Sarraff', url: 'https://sarraff.in/' },
            { name: t.faq, url: canonical },
          ]),
        ]}
      />
      <SiteHeader lang={lang} active="faq" rest="faq" langs={[...LANGS]} />
      <main className={styles.main}>
        <Breadcrumbs items={[{ name: 'Sarraff', href: '/' }, { name: t.faq }]} />
        <div className={styles.articleWrap}>
          <h1 className={styles.pageTitle}>{t.faqTitle}</h1>
          <p className={styles.pageIntro}>{t.faqIntro}</p>
          <FaqAccordion
            items={items.map((i) => ({
              question: i.question,
              answerHtml: i.answerHtml,
              learnMore: i.learnMore,
            }))}
            learnMoreLabel={t.learnMore}
          />
          <div className={styles.disclaimer}>{t.disclaimer}</div>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}

export function TonView({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const c = TON_CONTENT[lang];
  const canonical = absUrl(pagePath(lang, 'ton'));
  return (
    <div className={styles.shell}>
      <JsonLd
        data={[
          howToLd(c.verifyTitle, c.verifySteps),
          breadcrumbLd([
            { name: 'Sarraff', url: 'https://sarraff.in/' },
            { name: t.ton, url: canonical },
          ]),
        ]}
      />
      <SiteHeader lang={lang} active="ton" rest="ton" langs={[...LANGS]} />
      <main className={styles.main}>
        <Breadcrumbs items={[{ name: 'Sarraff', href: '/' }, { name: t.ton }]} />
        <div className={styles.articleWrap}>
          <span className={styles.chip}>TON</span>
          <h1 className={styles.pageTitle} style={{ marginTop: 14 }}>
            {c.title}
          </h1>
          <div className={styles.prose}>
            {c.intro.map((p, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: mdInline(p) }} />
            ))}
          </div>

          <h2 className={styles.sectionTitle}>{c.verifyTitle}</h2>
          <ol className={styles.steps}>
            {c.verifySteps.map((s, i) => (
              <li key={i} className={styles.step}>
                <span className={styles.stepNum}>{i + 1}</span>
                <div>
                  <div className={styles.stepName}>{s.name}</div>
                  <div className={styles.stepText} dangerouslySetInnerHTML={{ __html: mdInline(s.text) }} />
                </div>
              </li>
            ))}
          </ol>

          <h2 className={styles.sectionTitle}>{c.poolTitle}</h2>
          <div className={styles.factGrid}>
            {c.poolFacts.map((f) => (
              <div key={f.label} className={styles.factCard}>
                <div className={styles.factLabel}>{f.label}</div>
                <div className={styles.factValue}>{f.value}</div>
              </div>
            ))}
          </div>
          <div className={styles.prose}>
            {c.poolBody.map((p, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: mdInline(p) }} />
            ))}
          </div>

          <h2 className={styles.sectionTitle}>{c.riskTitle}</h2>
          <div className={styles.prose}>
            {c.riskBody.map((p, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: mdInline(p) }} />
            ))}
          </div>

          <h2 className={styles.sectionTitle}>{c.telegramTitle}</h2>
          <div className={styles.prose}>
            {c.telegramBody.map((p, i) => (
              <p key={i} dangerouslySetInnerHTML={{ __html: mdInline(p) }} />
            ))}
          </div>

          <h2 className={styles.sectionTitle}>{c.linksTitle}</h2>
          <div className={styles.linkList}>
            <a className={styles.extLink} href={JETTON_URL} target="_blank" rel="noopener noreferrer">
              <span>KRNT jetton master — Tonviewer</span>
              <span>→</span>
            </a>
            <a className={styles.extLink} href={POOL_URL} target="_blank" rel="noopener noreferrer">
              <span>STON.fi KRNT/GRAM pool — Tonviewer</span>
              <span>→</span>
            </a>
            <a className={styles.extLink} href={DEXSCREENER_URL} target="_blank" rel="noopener noreferrer">
              <span>Pool on DexScreener</span>
              <span>→</span>
            </a>
            <a className={styles.extLink} href="https://krnt.in/" target="_blank" rel="noopener noreferrer">
              <span>KARNET — krnt.in</span>
              <span>→</span>
            </a>
            <a className={styles.extLink} href="https://t.me/krntcoin" target="_blank" rel="noopener noreferrer">
              <span>Telegram — @krntcoin</span>
              <span>→</span>
            </a>
            <Link className={styles.extLink} href={pagePath(lang, 'learn/ton-swaps-jettons-pools')}>
              <span>{c.readArticle}</span>
              <span>→</span>
            </Link>
          </div>

          <div className={styles.disclaimer}>{t.disclaimer}</div>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
