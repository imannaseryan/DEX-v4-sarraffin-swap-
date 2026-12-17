import type { Metadata } from 'next';
import { SiteShell } from '@/components/Site/SiteHeader';
import { getArticles } from '@/lib/articles';
import { pageMetadata } from '@/lib/seo';
import { FaWrap, IndexView, JsonLd, UI, collectionLd, indexBreadcrumbLd } from '../../articles/_ui';

export const metadata: Metadata = pageMetadata({
  lang: 'fa',
  rest: 'articles',
  title: 'مقالات — آموزش صرافی غیرمتمرکز',
  description: UI.fa.indexDescription,
  langs: ['en', 'fa', 'ru'],
});

export default function FaArticlesIndexPage() {
  const articles = getArticles('fa');
  return (
    <SiteShell active="articles" lang="fa">
      <JsonLd data={[collectionLd('fa', articles), indexBreadcrumbLd('fa')]} />
      <FaWrap>
        <IndexView lang="fa" articles={articles} />
      </FaWrap>
    </SiteShell>
  );
}
