// Безопасный рендер текста админа в HTML. Работает и на сервере, и в браузере (предпросмотр в редакторе).
// Всё экранируется; из разметки допускаются только наши теги. Ссылки только http/https.
export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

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


const fmt = (s: string) =>
  esc(s)
    .replace(/\*\*([^\s*][^*]*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^\s*][^*]*?)\*/g, "<em>$1</em>")
    .replace(/(^|[\s(])_([^\s_][^_]*?)_(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>")

const a = (href: string, inner: string) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer nofollow">${inner}</a>`

// Итальянский адрес: «Via Miranese 217, Venezia Mestre» → ссылка на карту.
const ADDR = /\b((?:Via|Viale|Piazza|Piazzale|Corso|Calle|Strada|Vicolo|Largo|Riva|Fondamenta|Campo)\s+(?:[\p{L}'’.-]+\s+){0,4}?\d{1,4}[A-Za-z]?(?:\s*,\s*\p{Lu}[\p{L}'’-]*(?:\s\p{Lu}[\p{L}'’-]*){0,2})?)/u
const mapUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`

function withAddr(s: string): string {
  return fmt(s)
    // сначала разметка, потом адреса: так адрес внутри **жирного** тоже работает
    .split(new RegExp(ADDR.source, "gu"))
    .map((part, i) => (i % 2 === 0 ? part : a(mapUrl(part), part)))
    .join("")
}

function bare(s: string): string {
  return s
    .split(/(https?:\/\/[^\s<>"']+)/i)
    .map((part, i) => {
      if (i % 2 === 0) return withAddr(part)
      const m = part.match(/^(.*?)([.,;:!?)\]]*)$/s)!
      let ok = false
      try { ok = /^https?:$/.test(new URL(m[1]).protocol) } catch {}
      return ok ? a(m[1], esc(m[1])) + esc(m[2]) : esc(part)
    })
    .join("")
}

/** Строчная разметка: **жирный**, *курсив*, [текст](https://…), голые ссылки. */
export function inlineMd(raw: string): string {
  return raw
    .split(/(\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/)
    .map((p, i) => {
      if (i % 2 === 0) return bare(p)
      const m = p.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/)!
      let ok = false
      try { ok = /^https?:$/.test(new URL(m[2]).protocol) } catch {}
      return ok ? a(m[2], fmt(m[1])) : esc(p)
    })
    .join("")
}

const cite = (ref: string) => ` <cite>(${esc(ref.replace(/^\(|\)$/g, ""))})</cite>`
export const quoteBlock = (q: string, ref?: string, rich = true) => `<blockquote><p>${rich ? inlineMd(q) : esc(q)}${ref ? cite(ref) : ""}</p></blockquote>`

const SPECIAL = /^(#{1,3}\s|>|[-*]\s|\d+[.)]\s|-{3,}\s*$|\*{3,}\s*$)/

/**
 * Блоки: абзацы (пустая строка), «## заголовок», «> цитата (Ин. 3:16)», «- пункт», «1. пункт», «---».
 * Стих из Библии в любом из форматов (см. parseVerse) оформляется цитатой сам.
 */
export function mdToHtml(src: string): string {
  const lines = src.replace(/\r\n?/g, "\n").split("\n")
  const out: string[] = []
  let i = 0
  while (i < lines.length) {
    const l = lines[i]
    if (!l.trim()) { i++; continue }
    let m: RegExpMatchArray | null
    if ((m = l.match(/^(#{1,3})\s+(.*)$/))) {
      const t = m[1].length === 3 ? 4 : 3
      out.push(`<h${t}>${inlineMd(m[2])}</h${t}>`)
      i++
    } else if (/^(-{3,}|\*{3,})\s*$/.test(l)) {
      out.push("<hr>")
      i++
    } else if (l.startsWith(">")) {
      const buf: string[] = []
      while (i < lines.length && lines[i].startsWith(">")) buf.push(lines[i++].replace(/^>\s?/, ""))
      const q = buf.join(" ").trim()
      const r = q.match(/^(.*?)\s*\(([^()]+)\)$/s)
      out.push(r ? quoteBlock(r[1], r[2]) : quoteBlock(q))
    } else if (/^[-*]\s+/.test(l)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) items.push(`<li>${inlineMd(lines[i++].replace(/^[-*]\s+/, ""))}</li>`)
      out.push(`<ul>${items.join("")}</ul>`)
    } else if (/^\d+[.)]\s+/.test(l)) {
      const items: string[] = []
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i])) items.push(`<li>${inlineMd(lines[i++].replace(/^\d+[.)]\s+/, ""))}</li>`)
      out.push(`<ol>${items.join("")}</ol>`)
    } else {
      const buf: string[] = []
      while (i < lines.length && lines[i].trim() && !SPECIAL.test(lines[i])) buf.push(lines[i++])
      if (!buf.length) { buf.push(lines[i++]) }
      const v = parseVerse(buf.join("\n"))
      out.push(v ? quoteBlock(v.quote, v.ref, false) : `<p>${buf.map(inlineMd).join("<br>")}</p>`)
    }
  }
  return out.join("\n")
}
