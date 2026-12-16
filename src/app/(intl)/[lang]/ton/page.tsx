import type { Metadata } from "next";
import { TonView } from "@/components/Site/views";
import { LANGS, type Lang } from "@/lib/content";
import { TON_CONTENT } from "@/lib/tonContent";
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
    rest: "ton",
    title: TON_CONTENT[l].title,
    description: TON_CONTENT[l].description,
    langs: [...LANGS],
    ogImage: "/assets/og/ton-swaps-jettons-pools.jpg",
  });
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return <TonView lang={lang as Lang} />;
}
