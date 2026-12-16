import type { Metadata } from "next";
import { GlossaryView } from "@/components/Site/views";
import { getGlossary, LANGS } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const g = getGlossary("en");

export const metadata: Metadata = pageMetadata({
  lang: "en",
  rest: "glossary",
  title: g.title,
  description: g.description,
  langs: [...LANGS],
});

export default function Page() {
  return <GlossaryView lang="en" />;
}
