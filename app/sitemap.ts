import type { MetadataRoute } from "next"
import { getCommunities } from "@/lib/api"

const siteUrl = "https://www.meetula.com"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/communities`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/answers`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteUrl}/rules`, changeFrequency: "monthly", priority: 0.3 },
  ]

  try {
    const communities = await getCommunities()
    return [
      ...staticRoutes,
      ...communities
        .filter((community) => community.visibility !== "private")
        .map((community) => ({
          url: `${siteUrl}/c/${encodeURIComponent(community.slug)}`,
          lastModified: community.createdAt,
          changeFrequency: "weekly" as const,
          priority: 0.7,
        })),
    ]
  } catch {
    return staticRoutes
  }
}
