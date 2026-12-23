import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { source } from "@/lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/en`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
      alternates: {
        languages: {
          en: `${SITE_URL}/en`,
          zh: `${SITE_URL}/zh`,
        },
      },
    },
    {
      url: `${SITE_URL}/zh`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
      alternates: {
        languages: {
          en: `${SITE_URL}/en`,
          zh: `${SITE_URL}/zh`,
        },
      },
    },
  ];

  const enPages = source.getPages("en");
  for (const page of enPages) {
    const slugPath = page.slugs.length ? `/${page.slugs.join("/")}` : "";
    const enUrl = `${SITE_URL}/en/docs${slugPath}`;
    const zhUrl = `${SITE_URL}/zh/docs${slugPath}`;

    for (const url of [enUrl, zhUrl]) {
      entries.push({
        url,
        lastModified: now,
        changeFrequency: "weekly",
        priority: page.slugs.length === 0 ? 0.9 : 0.8,
        alternates: {
          languages: {
            en: enUrl,
            zh: zhUrl,
          },
        },
      });
    }
  }

  return entries;
}
