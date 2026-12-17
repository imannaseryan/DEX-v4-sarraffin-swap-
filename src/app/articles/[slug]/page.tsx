import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/Site/SiteHeader';
import { articleLangs, getArticle, getArticles } from '@/lib/articles';
import { pageMetadata } from '@/lib/seo';
import { ArticleView, JsonLd, articleBreadcrumbLd, articleLd } from '../_ui';

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles('en').map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle('en', slug);
  if (!article) return {};
  return {
    ...pageMetadata({
      lang: 'en',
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

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle('en', slug);
  if (!article) notFound();
  return (
    <SiteShell active="articles" lang="en">
      <JsonLd data={[articleLd('en', article), articleBreadcrumbLd('en', article)]} />
      <ArticleView lang="en" article={article} />
    </SiteShell>
  );
}
