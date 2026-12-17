import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteShell } from '@/components/Site/SiteHeader';
import { getArticlesByTag, getTags, tagLabel } from '@/lib/articles';
import { pageMetadata } from '@/lib/seo';
import { JsonLd, RuWrap, TagView, UI, collectionLd, tagBreadcrumbLd } from '../../../../articles/_ui';

export const dynamicParams = false;

export function generateStaticParams() {
  return getTags('ru').map(({ tag }) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const label = tagLabel('ru', tag);
  return pageMetadata({
    lang: 'ru',
    rest: `articles/tag/${tag}`,
    title: UI.ru.tagTitle(label),
    description: UI.ru.tagDescription(label),
    langs: ['en', 'fa', 'ru'],
  });
}

export default async function RuTagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const articles = getArticlesByTag('ru', tag);
  if (articles.length === 0) notFound();
  return (
    <SiteShell active="articles" lang="ru">
      <JsonLd data={[collectionLd('ru', articles, tag), tagBreadcrumbLd('ru', tag)]} />
      <RuWrap>
        <TagView lang="ru" tag={tag} articles={articles} />
      </RuWrap>
    </SiteShell>
  );
}
