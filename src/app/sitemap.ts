import type { MetadataRoute } from "next";
import { readCollections, readPhotos, readLocations, readJournal } from "@/lib/content";
import { getVisibleCaseStudies } from "@/lib/case-studies";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const lastModified = new Date();

  return [
    {
      url: `${base}/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${base}/portfolio`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${base}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${base}/custom-order`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${base}/policies`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${base}/work`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...getVisibleCaseStudies().map((study) => ({
      url: `${base}/work/${study.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...readCollections().map((collection) => ({
      url: `${base}/collection/${collection.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...readPhotos().map((photo) => ({
      url: `${base}/photo/${photo.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...readLocations()
      .filter((loc) => loc.published)
      .map((loc) => ({
        url: `${base}/locations/${loc.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ...readJournal()
      .filter((post) => post.published)
      .map((post) => ({
        url: `${base}/journal/${post.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.5,
      })),
    ...(process.env.NEXT_PUBLIC_GUIDE_LIVE === "1"
      ? [
          {
            url: `${base}/guide`,
            lastModified: new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.5,
          },
        ]
      : []),
  ];
}