import { loadPosts, plain } from "@/lib/posts"
import { SITE_URL } from "@/lib/site"

export const revalidate = 300
const entities: Record<string, string> = {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}
const xml = (s: string) => s.replace(/[&<>"']/g, c => (entities[c] || c)).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
export async function GET() {
  const posts = (await loadPosts().catch(() => [])).filter(p => p.source === "manual" && Number.isSafeInteger(p.id)).slice(0, 30)
  const items = posts.map(p => {
    const url = SITE_URL + "/blog/" + p.id, body = plain(p.html)
    const date = new Date(p.at), pub = Number.isNaN(date.getTime()) ? "" : "<pubDate>" + date.toUTCString() + "</pubDate>"
    return "<item><title>" + xml(p.title || body.slice(0, 90) || "Заметка") + "</title><link>" + xml(url) + "</link><guid>" + xml(url) + "</guid>" + pub + "<description>" + xml(body.slice(0, 500)) + "</description></item>"
  }).join("")
  const feed = '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Христос в тебе — дневник служения</title><link>' + xml(SITE_URL + "/ministry-hub#diary") + '</link><description>Новые заметки служения Даниила</description><language>ru</language>' + items + "</channel></rss>"
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "X-Content-Type-Options": "nosniff" } })
}
