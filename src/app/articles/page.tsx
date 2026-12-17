import type { Metadata } from 'next';
import { SiteShell } from '@/components/Site/SiteHeader';
import { getArticles } from '@/lib/articles';
import { pageMetadata } from '@/lib/seo';
import { IndexView, JsonLd, UI, collectionLd, indexBreadcrumbLd } from './_ui';

export const metadata: Metadata = pageMetadata({
  lang: 'en',
  rest: 'articles',
  title: 'Articles — DEX education',
  description: UI.en.indexDescription,
  langs: ['en', 'fa', 'ru'],
});

export default function ArticlesIndexPage() {
  const articles = getArticles('en');
  return (
    <SiteShell active="articles" lang="en">
      <JsonLd data={[collectionLd('en', articles), indexBreadcrumbLd('en')]} />
      <IndexView lang="en" articles={articles} />
    </SiteShell>
  );
}
