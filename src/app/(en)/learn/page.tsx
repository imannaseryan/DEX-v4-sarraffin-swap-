import type { Metadata } from "next";
import { LearnHubView } from "@/components/Site/views";
import { LANGS } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { UI } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  lang: "en",
  rest: "learn",
  title: UI.en.learnTitle,
  description: UI.en.learnIntro,
  langs: [...LANGS],
});

export default function Page() {
  return <LearnHubView lang="en" />;
}
