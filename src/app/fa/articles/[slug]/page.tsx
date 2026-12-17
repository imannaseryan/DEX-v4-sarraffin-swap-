import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/Site/SiteHeader';
import { articleLangs, getArticle, getArticles } from '@/lib/articles';
import { pageMetadata } from '@/lib/seo';
import { ArticleView, FaWrap, JsonLd, articleBreadcrumbLd, articleLd } from '../../../articles/_ui';

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles('fa').map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle('fa', slug);
  if (!article) return {};
  return {
    ...pageMetadata({
      lang: 'fa',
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

export default async function FaArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle('fa', slug);
  if (!article) notFound();
  return (
    <SiteShell active="articles" lang="fa">
      <JsonLd data={[articleLd('fa', article), articleBreadcrumbLd('fa', article)]} />
      <FaWrap>
        <ArticleView lang="fa" article={article} />
      </FaWrap>
    </SiteShell>
  );
}
