import type { MetadataRoute } from "next"
import { getCards } from "@/lib/cards"
import { loadPosts } from "@/lib/posts"
import { SITE_URL } from "@/lib/site"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, cards] = await Promise.all([loadPosts().catch(() => []), getCards().catch(() => [])])
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/ministry`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/media`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/books`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/questions`, changeFrequency: "weekly", priority: 0.6 },
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.id}`, lastModified: new Date(p.at), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...cards.filter((c) => c.slug && c.content?.length).map((c) => ({ url: `${SITE_URL}/b/${c.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ]
}
