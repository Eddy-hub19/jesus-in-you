// Telegram entities -> безопасный HTML. Смещения в Telegram считаются в UTF-16, как и в JS-строках.
export type Entity = { type: string; offset: number; length: number; url?: string; user?: { username?: string } }

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const safeUrl = (u?: string) => (u && /^(https?:\/\/|tg:\/\/|mailto:)/i.test(u) ? esc(u) : null)

function tagFor(e: Entity, text: string): [string, string] | null {
  const simple: Record<string, string> = { bold: "b", italic: "i", underline: "u", strikethrough: "s", code: "code", pre: "pre", blockquote: "blockquote", expandable_blockquote: "blockquote" }
  if (simple[e.type]) return [`<${simple[e.type]}>`, `</${simple[e.type]}>`]
  if (e.type === "spoiler") return ['<span class="tg-spoiler">', "</span>"]
  const a = (href: string | null) => (href ? [`<a href="${href}" target="_blank" rel="noopener noreferrer nofollow">`, "</a>"] as [string, string] : null)
  if (e.type === "text_link") return a(safeUrl(e.url))
  if (e.type === "url") {
    const raw = text.slice(e.offset, e.offset + e.length)
    return a(safeUrl(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`))
  }
  if (e.type === "mention") return a(safeUrl(`https://t.me/${text.slice(e.offset + 1, e.offset + e.length)}`))
  return null
}

export function toHtml(text = "", entities: Entity[] = []): string {
  const opens: string[][] = Array.from({ length: text.length + 1 }, () => [])
  const closes: string[][] = Array.from({ length: text.length + 1 }, () => [])
  const sorted = [...entities].sort((x, y) => x.offset - y.offset || y.length - x.length) // внешние раньше внутренних
  for (const e of sorted) {
    const t = tagFor(e, text)
    if (!t || e.length <= 0) continue
    const end = Math.min(e.offset + e.length, text.length)
    opens[e.offset]?.push(t[0])
    closes[end].unshift(t[1]) // внутренние закрываются раньше
  }
  let out = ""
  for (let i = 0; i <= text.length; i++) {
    out += closes[i].join("") + opens[i].join("")
    if (i < text.length) out += esc(text[i])
  }
  return out
}

const API = () => `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`
export const scrub = (e: unknown) =>
  String(e instanceof Error ? e.message : e).replaceAll(process.env.TELEGRAM_BOT_TOKEN ?? "\0", "***")

/** Скачивает файл по file_id. Возвращает null, если файл недоступен (например, >20 МБ). */
export async function download(fileId: string): Promise<{ buf: Buffer; ext: string } | null> {
  const r = await fetch(`${API()}/getFile?file_id=${encodeURIComponent(fileId)}`).then((x) => x.json())
  if (!r.ok || !r.result?.file_path) return null
  const path: string = r.result.file_path
  const f = await fetch(`https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${path}`)
  if (!f.ok) return null
  return { buf: Buffer.from(await f.arrayBuffer()), ext: (path.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin" }
}
