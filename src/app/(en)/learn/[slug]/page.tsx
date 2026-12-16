import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/Site/views";
import { getArticle, listArticleSlugs } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return listArticleSlugs("en").map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle("en", slug);
  if (!article) return {};
  return pageMetadata({
    lang: "en",
    rest: `learn/${slug}`,
    title: article.title,
    description: article.description,
    langs: article.availableLangs,
    ogImage: article.ogImage,
    type: "article",
    publishedTime: article.date,
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getArticle("en", slug)) notFound();
  return <ArticleView lang="en" slug={slug} />;
}
