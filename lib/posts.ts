import { revalidatePath } from "next/cache"
import { db } from "./supabase"
import { esc, parseVerse } from "./md"
export { parseVerse }

export type Media = { type: "photo" | "video"; url: string | null; width?: number; height?: number; path?: string }
export type Block = { t: "text"; v: string } | { t: "img"; url: string; path: string }
type Row = { id: number; media_group_id: string | null; text_html: string; media: Media[]; telegram_url: string | null; posted_at: string; title: string | null; source: string; blocks: Block[] | null; is_hidden: boolean }
export type Post = { id: number; ids: number[]; html: string; media: Media[]; url: string | null; at: string; title: string | null; source: string; blocks: Block[] | null; hidden: boolean }

const COLS = "id,media_group_id,text_html,media,telegram_url,posted_at,title,source,blocks,is_hidden"

export const fmt = (iso: string) => new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" })

const quoteHtml = (q: string, ref?: string) => `<blockquote>${esc(q)}${ref ? ` <cite>(${esc(ref.replace(/^\(|\)$/g, ""))})</cite>` : ""}</blockquote>`

function inline(s: string): string {
  return s
    .split(/(https?:\/\/[^\s<>"']+)/i)
    .map((part, i) => {
      if (i % 2 === 0) return esc(part)
      const m = part.match(/^(.*?)([.,;:!?)\]]*)$/s)!
      let ok = false
      try {
        ok = /^https?:$/.test(new URL(m[1]).protocol)
      } catch {}
      return ok ? `<a href="${esc(m[1])}" target="_blank" rel="noopener noreferrer nofollow">${esc(m[1])}</a>${esc(m[2])}` : esc(part)
    })
    .join("")
}

export function textToHtml(s: string): string {
  return s
    .split(/\n{2,}/)
    .map((p) => {
      const t = p.trim()
      if (t.startsWith("> ")) {
        const q = t.split("\n").map((l) => l.replace(/^>\s?/, "")).join(" ").trim()
        const m = q.match(/^(.*?)\s*\(([^()]+)\)$/s)
        return m ? quoteHtml(m[1], m[2]) : quoteHtml(q)
      }
      const v = parseVerse(t)
      return v ? quoteHtml(v.quote, v.ref) : inline(p)
    })
    .join("\n\n")
}

const ENT: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"' }
export const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&(amp|lt|gt|quot);/g, (m) => ENT[m]).replace(/\s+/g, " ").trim()

export function merge(rows: Row[]): Post[] {
  const out: Post[] = []
  const groups = new Map<string, Post>()
  for (const r of rows) {
    const g = r.media_group_id ? groups.get(r.media_group_id) : undefined
    if (g) {
      g.ids.push(r.id)
      g.media.unshift(...r.media)
      if (!g.html) g.html = r.text_html
      g.url = r.telegram_url
      g.at = r.posted_at
      g.hidden = g.hidden && r.is_hidden
      continue
    }
    const p: Post = { id: r.id, ids: [r.id], html: r.text_html, media: [...r.media], url: r.telegram_url, at: r.posted_at, title: r.title, source: r.source, blocks: r.blocks, hidden: r.is_hidden }
    if (r.media_group_id) groups.set(r.media_group_id, p)
    out.push(p)
  }
  return out
}

export async function loadPosts(all = false): Promise<Post[]> {
  let q
  try {
    q = db().from("posts").select(COLS).order("posted_at", { ascending: false }).limit(1000)
  } catch (error) {
    console.error("posts unavailable:", error instanceof Error ? error.message : "Unable to connect")
    return []
  }
  if (!all) q = q.eq("is_hidden", false)
  const { data, error } = await q
  if (error) {
    console.error("posts failed:", error.message)
    return []
  }
  return merge((data ?? []) as Row[])
}

// The homepage needs only three published posts, not the entire archive.
// Telegram albums may span the initial window, so fetch each selected album
// in full and retain the same canonical row and display order as loadPosts.
export async function loadRecentPosts(limit = 3): Promise<Post[]> {
  const count = Math.max(1, Math.min(12, Math.floor(limit) || 3))
  const windowSize = count * 8
  try {
    const s = db()
    const { data, error } = await s.from("posts").select(COLS).eq("is_hidden", false)
      .order("posted_at", { ascending: false }).limit(windowSize)
    if (error) return loadPosts().then(posts => posts.slice(0, count))
    const rows = (data ?? []) as Row[]
    const selected = merge(rows).slice(0, count)
    if (selected.length < count && rows.length === windowSize) {
      return (await loadPosts()).slice(0, count)
    }
    const selectedIds = new Set(selected.map(post => post.id))
    const representatives = rows.filter(row => selectedIds.has(row.id))
    const groupIds = representatives.flatMap(row => row.media_group_id ? [row.media_group_id] : [])
    if (!groupIds.length) return selected
    const albums = await s.from("posts").select(COLS).eq("is_hidden", false)
      .in("media_group_id", groupIds).order("posted_at", { ascending: false })
    if (albums.error) return (await loadPosts()).slice(0, count)
    const albumRows = (albums.data ?? []) as Row[]
    return representatives.map(row => {
      if (!row.media_group_id) return merge([row])[0]
      const rest = albumRows.filter(member => member.media_group_id === row.media_group_id && member.id !== row.id)
      return merge([row, ...rest])[0]
    })
  } catch {
    return (await loadPosts()).slice(0, count)
  }
}

export async function getPost(id: number): Promise<Post | null> {
  const s = db()
  const { data, error } = await s.from("posts").select(COLS).eq("id", id).eq("is_hidden", false).maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return null
  const row = data as Row
  if (!row.media_group_id) return merge([row])[0]
  const g = await s.from("posts").select(COLS).eq("media_group_id", row.media_group_id).eq("is_hidden", false).order("posted_at", { ascending: false })
  if (g.error) throw new Error(g.error.message)
  return merge((g.data ?? [row]) as Row[])[0]
}

export function revalidateBlog() {
  revalidatePath("/")
  revalidatePath("/blog")
  revalidatePath("/b/otkroveniya")
  revalidatePath("/topics/[slug]", "page")
  revalidatePath("/blog/[id]", "page")
}
