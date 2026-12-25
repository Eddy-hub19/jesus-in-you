import { topics } from "@/lib/topics"
import type { MetadataRoute } from "next"
import { getBooks } from "@/lib/books"
import { publishedCount, publishedWords } from "@/lib/daily-word"
import { mediaRows } from "@/lib/media-catalog"
import { MEDIA_PREFIX, validMediaId } from "@/lib/media-item"
import { getCards } from "@/lib/cards"
import { loadPosts } from "@/lib/posts"
import { SITE_URL } from "@/lib/site"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, cards] = await Promise.all([loadPosts().catch(() => []), getCards().catch(() => [])])
  const media = await mediaRows().catch(() => [])
  const publicMedia = media.flatMap(row => {
    try {
      const item = JSON.parse(row.value)
      return validMediaId(item.id) && row.key === MEDIA_PREFIX + item.id && !item.hidden && ["photo", "audio", "video"].includes(item.kind) ? [item.id as string] : []
    } catch { return [] }
  })
  const books = await getBooks()
  const words = publishedWords(publishedCount())
  return [
    { url: SITE_URL + "/contact", changeFrequency: "monthly", priority: 0.6 },
    { url: SITE_URL + "/invite", changeFrequency: "monthly", priority: 0.6 },
    { url: SITE_URL + "/audio-journey", changeFrequency: "monthly", priority: 0.5 },
    { url: SITE_URL + "/community-testimonies", changeFrequency: "weekly", priority: 0.6 },
    { url: SITE_URL + "/feeds", changeFrequency: "monthly", priority: 0.4 },
    { url: SITE_URL + "/topics", changeFrequency: "monthly", priority: 0.7 },
    ...topics.map(t=>({url:SITE_URL+"/topics/"+t.slug,changeFrequency:"weekly" as const,priority:0.6})),
    { url: SITE_URL + "/sermons", changeFrequency: "weekly", priority: 0.7 },
    { url: SITE_URL + "/archive", changeFrequency: "monthly", priority: 0.5 },
    { url: SITE_URL + "/word", changeFrequency: "daily", priority: 0.8 },
    ...words.map(w => ({ url: SITE_URL + "/word/" + w.date, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...publicMedia.map(id => ({ url: SITE_URL + "/media/item/" + id, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...books.filter(b => /^[A-Za-z0-9_-]{1,120}$/.test(b.id)).map(b => ({ url: SITE_URL + "/books/" + encodeURIComponent(b.id), changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: SITE_URL + "/faith", changeFrequency: "monthly", priority: 0.8 },
    { url: SITE_URL + "/bible", changeFrequency: "monthly", priority: 0.8 },
    { url: SITE_URL + "/academy", changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/ministry-hub`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/ministry`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/gallery`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/media`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/my-testimonies`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/worship`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/books`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/questions`, changeFrequency: "weekly", priority: 0.6 },
    ...posts.filter(p => Number.isFinite(Date.parse(p.at))).map((p) => ({ url: `${SITE_URL}/blog/${p.id}`, lastModified: new Date(p.at), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...cards.filter((c) => c.slug && c.content?.length).map((c) => ({ url: `${SITE_URL}/b/${c.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ]
}
