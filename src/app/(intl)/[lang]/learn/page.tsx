import type { Metadata } from "next";
import { LearnHubView } from "@/components/Site/views";
import { LANGS, type Lang } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { UI } from "@/lib/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const l = lang as Lang;
  return pageMetadata({
    lang: l,
    rest: "learn",
    title: UI[l].learnTitle,
    description: UI[l].learnIntro,
    langs: [...LANGS],
  });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <LearnHubView lang={lang as Lang} />;
}
