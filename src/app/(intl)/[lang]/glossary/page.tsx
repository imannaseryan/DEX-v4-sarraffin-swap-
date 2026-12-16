import type { Metadata } from "next";
import { GlossaryView } from "@/components/Site/views";
import { getGlossary, LANGS, type Lang } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const l = lang as Lang;
  return pageMetadata({
    lang: l,
    rest: "glossary",
    title: getGlossary(l).title,
    description: getGlossary(l).description,
    langs: [...LANGS],
    ogImage: undefined,
  });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <GlossaryView lang={lang as Lang} />;
}
