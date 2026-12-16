import type { Metadata } from "next";
import { FaqView } from "@/components/Site/views";
import { LANGS, type Lang } from "@/lib/content";
import { UI } from "@/lib/ui";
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
    rest: "faq",
    title: UI[l].faqTitle,
    description: UI[l].faqIntro,
    langs: [...LANGS],
    ogImage: undefined,
  });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <FaqView lang={lang as Lang} />;
}
