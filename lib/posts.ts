import { revalidatePath } from "next/cache"
import { db } from "./supabase"
import { esc } from "./telegram"

export type Media = { type: "photo" | "video"; url: string | null; width?: number; height?: number; path?: string }
export type Block = { t: "text"; v: string } | { t: "img"; url: string; path: string }
type Row = { id: number; media_group_id: string | null; text_html: string; media: Media[]; telegram_url: string | null; posted_at: string; title: string | null; source: string; blocks: Block[] | null; is_hidden: boolean }
export type Post = { id: number; ids: number[]; html: string; media: Media[]; url: string | null; at: string; title: string | null; source: string; blocks: Block[] | null; hidden: boolean }

const COLS = "id,media_group_id,text_html,media,telegram_url,posted_at,title,source,blocks,is_hidden"

export const fmt = (iso: string) => new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" })

// ---------- Стихи из Библии ----------
// Ссылка: «Ин. 14:6», «Ин 3:16», «Иоанна 3:16», «1 Кор. 13:4-7», «Деяния апостолов 2:1».
const REF = String.raw`(?:[1-3]\s?)?[А-ЯЁ][а-яё]{1,14}\.?(?:\s[а-яё]{3,14})?\s?\d{1,3}\s?[:.,]\s?\d{1,3}(?:\s?[-–—]\s?\d{1,3})?(?:\s?,\s?\d{1,3})*`
const OQ = '[«"„“]'
const CQ = '[»"”“]'
const V_QUOTE_REF = new RegExp(`^(${OQ}[\\s\\S]+?${CQ})\\s*[—–-]?\\s*\\(?(${REF})\\)?\\.?$`) // «текст» (Ин. 3:16) / — Ин 3:16
const V_REF_QUOTE = new RegExp(`^\\(?(${REF})\\)?\\s*[:—–-]?\\s*(${OQ}[\\s\\S]+${CQ})$`) // Ин. 3:16: «текст»
const V_REF_TEXT = new RegExp(`^(${REF})\\s*[:—–-]\\s*([\\s\\S]+)$`) // Ин. 3:16 — текст
const V_TEXT_REF = new RegExp(`^([\\s\\S]+?[.!?…»"”])\\s*[—–]\\s*\\(?(${REF})\\)?$`) // текст. — Ин. 3:16

/** Абзац — стих? Возвращает текст и ссылку в любом из распространённых форматов. */
export function parseVerse(p: string): { quote: string; ref: string } | null {
  const t = p.trim().replace(/\s*\n\s*/g, " ")
  let m = t.match(V_QUOTE_REF)
  if (m) return { quote: m[1], ref: m[2] }
  m = t.match(V_REF_QUOTE)
  if (m) return { quote: m[2], ref: m[1] }
  m = t.match(V_TEXT_REF)
  if (m) return { quote: m[1], ref: m[2] }
  m = t.match(V_REF_TEXT)
  if (m) return { quote: m[2], ref: m[1] }
  return null
}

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

/** Безопасный HTML из обычного текста: всё экранируется, ссылки http/https кликабельны, стихи из Библии — цитаты. */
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

/** Строки (от новых к старым) -> посты. Альбом = общий media_group_id: один пост, подпись из сообщения, где она есть. */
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

/** all=true — вместе со скрытыми (только для админки). */
export async function loadPosts(all = false): Promise<Post[]> {
  let q = db().from("posts").select(COLS).order("posted_at", { ascending: false }).limit(1000)
  if (!all) q = q.eq("is_hidden", false)
  const { data, error } = await q
  if (error) {
    console.error("posts failed:", error.message)
    return []
  }
  return merge((data ?? []) as Row[])
}

/** Один видимый пост (с остальными частями альбома) или null. Ошибку БД не маскируем под 404. */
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
  revalidatePath("/blog/[id]", "page")
}
