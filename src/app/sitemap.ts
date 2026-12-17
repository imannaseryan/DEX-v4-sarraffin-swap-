export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import {
  ARTICLE_LANGS,
  articlePath,
  articlesIndexPath,
  getArticles,
  getArticlesByTag,
  getTags,
  tagPath,
} from "@/lib/articles";

// DEX page + FAQ + the full articles section (indexes, articles and tag
// pages in EN, FA and RU), derived from content/articles/*.md so new files
// join the sitemap automatically.
export default function sitemap(): MetadataRoute.Sitemap {
  const today = "2026-12-17";
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: today,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/faq/`,
      lastModified: today,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/fa/faq/`,
      lastModified: today,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/ru/faq/`,
      lastModified: today,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/liquidity/`,
      lastModified: today,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/minting/`,
      lastModified: today,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/developer/`,
      lastModified: today,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  for (const lang of ARTICLE_LANGS) {
    const articles = getArticles(lang);
    const latest = articles[0]?.date ?? today;

    entries.push({
      url: `${SITE_URL}${articlesIndexPath(lang)}`,
      lastModified: latest,
      changeFrequency: "weekly",
      priority: 0.8,
    });

    for (const article of articles) {
      entries.push({
        url: `${SITE_URL}${articlePath(lang, article.slug)}`,
        lastModified: article.date,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }

    for (const { tag } of getTags(lang)) {
      const tagged = getArticlesByTag(lang, tag);
      entries.push({
        url: `${SITE_URL}${tagPath(lang, tag)}`,
        lastModified: tagged[0]?.date ?? latest,
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  }

  return entries;
}
