import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/Site/SiteHeader';
import { articleLangs, getArticle, getArticles } from '@/lib/articles';
import { pageMetadata } from '@/lib/seo';
import { ArticleView, JsonLd, RuWrap, articleBreadcrumbLd, articleLd } from '../../../articles/_ui';

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles('ru').map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle('ru', slug);
  if (!article) return {};
  return {
    ...pageMetadata({
      lang: 'ru',
      rest: `articles/${slug}`,
      title: article.title,
      description: article.description,
      langs: articleLangs(slug),
      type: 'article',
      publishedTime: article.date,
    }),
    keywords: article.keywords,
  };
}

export default async function RuArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle('ru', slug);
  if (!article) notFound();
  return (
    <SiteShell active="articles" lang="ru">
      <JsonLd data={[articleLd('ru', article), articleBreadcrumbLd('ru', article)]} />
      <RuWrap>
        <ArticleView lang="ru" article={article} />
      </RuWrap>
    </SiteShell>
  );
}
