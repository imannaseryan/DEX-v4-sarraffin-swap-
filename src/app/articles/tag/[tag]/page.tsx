import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/Site/SiteHeader';
import { getArticlesByTag, getTags, tagLabel } from '@/lib/articles';
import { pageMetadata } from '@/lib/seo';
import { JsonLd, TagView, UI, collectionLd, tagBreadcrumbLd } from '../../_ui';

export const dynamicParams = false;

export function generateStaticParams() {
  return getTags('en').map(({ tag }) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const label = tagLabel('en', tag);
  return pageMetadata({
    lang: 'en',
    rest: `articles/tag/${tag}`,
    title: UI.en.tagTitle(label),
    description: UI.en.tagDescription(label),
    langs: ['en', 'fa', 'ru'],
  });
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const articles = getArticlesByTag('en', tag);
  if (articles.length === 0) notFound();
  return (
    <SiteShell active="articles" lang="en">
      <JsonLd data={[collectionLd('en', articles, tag), tagBreadcrumbLd('en', tag)]} />
      <TagView lang="en" tag={tag} articles={articles} />
    </SiteShell>
  );
}
