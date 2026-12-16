export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { availableLangsForSlug, LANGS, listArticleSlugs, type Lang } from "@/lib/content";
import { absUrl, pagePath, SITE_URL } from "@/lib/seo";

function alternates(rest: string, langs: Lang[]) {
  const languages: Record<string, string> = {};
  for (const l of langs) languages[l] = absUrl(pagePath(l, rest));
  languages["x-default"] = absUrl(pagePath("en", rest));
  return { languages };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  const today = "2026-12-16";

  entries.push({
    url: `${SITE_URL}/`,
    lastModified: today,
    changeFrequency: "weekly",
    priority: 1,
  });

  for (const rest of ["learn", "ton", "glossary", "faq"]) {
    for (const lang of LANGS) {
      entries.push({
        url: absUrl(pagePath(lang, rest)),
        lastModified: today,
        changeFrequency: rest === "learn" ? "weekly" : "monthly",
        priority: rest === "learn" ? 0.9 : 0.7,
        alternates: alternates(rest, [...LANGS]),
      });
    }
  }

  const slugs = new Set<string>();
  for (const lang of LANGS) for (const s of listArticleSlugs(lang)) slugs.add(s);
  for (const slug of slugs) {
    const langs = availableLangsForSlug(slug);
    for (const lang of langs) {
      entries.push({
        url: absUrl(pagePath(lang, `learn/${slug}`)),
        lastModified: today,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: alternates(`learn/${slug}`, langs),
      });
    }
  }

  return entries;
}
