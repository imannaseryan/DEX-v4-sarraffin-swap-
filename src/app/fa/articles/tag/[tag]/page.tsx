import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/Site/SiteHeader';
import { getArticlesByTag, getTags, tagLabel } from '@/lib/articles';
import { pageMetadata } from '@/lib/seo';
import { FaWrap, JsonLd, TagView, UI, collectionLd, tagBreadcrumbLd } from '../../../../articles/_ui';

export const dynamicParams = false;

export function generateStaticParams() {
  return getTags('fa').map(({ tag }) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const label = tagLabel('fa', tag);
  return pageMetadata({
    lang: 'fa',
    rest: `articles/tag/${tag}`,
    title: UI.fa.tagTitle(label),
    description: UI.fa.tagDescription(label),
    langs: ['en', 'fa', 'ru'],
  });
}

export default async function FaTagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const articles = getArticlesByTag('fa', tag);
  if (articles.length === 0) notFound();
  return (
    <SiteShell active="articles" lang="fa">
      <JsonLd data={[collectionLd('fa', articles, tag), tagBreadcrumbLd('fa', tag)]} />
      <FaWrap>
        <TagView lang="fa" tag={tag} articles={articles} />
      </FaWrap>
    </SiteShell>
  );
}
