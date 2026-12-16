import type { Metadata } from "next";
import { TonView } from "@/components/Site/views";
import { LANGS } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { TON_CONTENT } from "@/lib/tonContent";

export const metadata: Metadata = pageMetadata({
  lang: "en",
  rest: "ton",
  title: TON_CONTENT.en.title,
  description: TON_CONTENT.en.description,
  langs: [...LANGS],
  ogImage: "/assets/og/ton-swaps-jettons-pools.jpg",
});

export default function Page() {
  return <TonView lang="en" />;
}
