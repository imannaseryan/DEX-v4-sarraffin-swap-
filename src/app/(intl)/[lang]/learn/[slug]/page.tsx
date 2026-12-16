import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/Site/views";
import { getArticle, listArticleSlugs, type Lang } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  const out: { lang: string; slug: string }[] = [];
  for (const lang of ["fa", "ru", "ar", "es"] as Lang[]) {
    for (const slug of listArticleSlugs(lang)) out.push({ lang, slug });
  }
  return out;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const l = lang as Lang;
  const article = getArticle(l, slug);
  if (!article) return {};
  return pageMetadata({
    lang: l,
    rest: `learn/${slug}`,
    title: article.title,
    description: article.description,
    langs: article.availableLangs,
    ogImage: article.ogImage,
    type: "article",
    publishedTime: article.date,
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const l = lang as Lang;
  if (!getArticle(l, slug)) notFound();
  return <ArticleView lang={l} slug={slug} />;
}
