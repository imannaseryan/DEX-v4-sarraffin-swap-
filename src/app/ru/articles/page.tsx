import type { Metadata } from 'next';
import { SiteShell } from '@/components/Site/SiteHeader';
import { getArticles } from '@/lib/articles';
import { pageMetadata } from '@/lib/seo';
import { IndexView, JsonLd, RuWrap, UI, collectionLd, indexBreadcrumbLd } from '../../articles/_ui';

export const metadata: Metadata = pageMetadata({
  lang: 'ru',
  rest: 'articles',
  title: 'Статьи — обучение DEX',
  description: UI.ru.indexDescription,
  langs: ['en', 'fa', 'ru'],
});

export default function RuArticlesIndexPage() {
  const articles = getArticles('ru');
  return (
    <SiteShell active="articles" lang="ru">
      <JsonLd data={[collectionLd('ru', articles), indexBreadcrumbLd('ru')]} />
      <RuWrap>
        <IndexView lang="ru" articles={articles} />
      </RuWrap>
    </SiteShell>
  );
}
