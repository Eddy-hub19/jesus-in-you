import type { ReactNode } from "react"
import { parseVerse } from "@/lib/posts"

// Текст истории: абзацы через пустую строку, строка с "> " — цитата, "(Ин. 14:6)" в конце цитаты — ссылка на стих.
function quote(s: string): ReactNode {
  const m = s.match(/^(.*?)\s*(\([^()]+\))$/s)
  return m ? <>{m[1]} <cite>{m[2]}</cite></> : s
}

// Стих без «> » (в кавычках со ссылкой и т.п.) оформляется как цитата автоматически.
function verse(b: string, i: number) {
  const v = parseVerse(b)
  return v ? (
    <blockquote key={i}><p>{v.quote} <cite>({v.ref.replace(/^\(|\)$/g, "")})</cite></p></blockquote>
  ) : (
    <p key={i}>{b}</p>
  )
}

export default function Story({ text }: { text: string }) {
  return (
    <div className="prose">
      {text.split(/\n{2,}/).map((b, i) =>
        b.startsWith("> ") ? (
          <blockquote key={i}><p>{quote(b.slice(2).replace(/\n> /g, " "))}</p></blockquote>
        ) : (
          verse(b, i)
        ),
      )}
    </div>
  )
}
