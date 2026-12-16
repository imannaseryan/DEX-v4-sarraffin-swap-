import type { Metadata } from "next";
import { FaqView } from "@/components/Site/views";
import { LANGS } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { UI } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  lang: "en",
  rest: "faq",
  title: UI.en.faqTitle,
  description: UI.en.faqIntro,
  langs: [...LANGS],
});

export default function Page() {
  return <FaqView lang="en" />;
}
