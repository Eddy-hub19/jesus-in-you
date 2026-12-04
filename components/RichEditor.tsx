"use client"

import { useRef, useState } from "react"
import { mdToHtml } from "@/lib/md"

type Edit = (v: string, s: number, e: number) => { v: string; s: number; e: number }

// Редактор большого текста: панель форматирования над текстовым полем и живой предпросмотр (тот же рендер, что на сайте).
export function RichEditor({ value, onChange, rows = 16, preview = "side" }: { value: string; onChange: (v: string) => void; rows?: number; preview?: "side" | "toggle" }) {
  const ta = useRef<HTMLTextAreaElement>(null)
  const [show, setShow] = useState(false) // для режима toggle

  const edit = (fn: Edit) => {
    const el = ta.current
    if (!el) return
    const r = fn(value, el.selectionStart, el.selectionEnd)
    onChange(r.v)
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(r.s, r.e) })
  }
  const wrap = (pre: string, post: string, ph: string) =>
    edit((v, s, e) => { const t = v.slice(s, e) || ph; return { v: v.slice(0, s) + pre + t + post + v.slice(e), s: s + pre.length, e: s + pre.length + t.length } })
  // строки: добавляет префикс всем выделенным строкам, а если он уже есть у всех, снимает
  const lines = (mk: (i: number) => string, strip: RegExp) =>
    edit((v, s, e) => {
      const ls = v.lastIndexOf("\n", s - 1) + 1
      let le = v.indexOf("\n", e)
      if (le < 0) le = v.length
      const block = v.slice(ls, le).split("\n")
      const all = block.every((l) => strip.test(l))
      const t = block.map((l, i) => (all ? l.replace(strip, "") : mk(i) + l.replace(strip, ""))).join("\n")
      return { v: v.slice(0, ls) + t + v.slice(le), s: ls, e: ls + t.length }
    })
  const link = () => {
    const url = window.prompt("Адрес ссылки (https://…)", "https://")
    if (!url || !/^https?:\/\/\S+$/i.test(url.trim())) return
    edit((v, s, e) => { const t = v.slice(s, e) || "текст ссылки"; const ins = `[${t}](${url.trim()})`; return { v: v.slice(0, s) + ins + v.slice(e), s: s + 1, e: s + 1 + t.length } })
  }
  const rule = () => edit((v, s) => { const ins = "\n\n---\n\n"; return { v: v.slice(0, s) + ins + v.slice(s), s: s + ins.length, e: s + ins.length } })

  const btn = (label: string, title: string, fn: () => void, cls = "") => (
    <button type="button" className={`rich__b ${cls}`} title={title} aria-label={title} onClick={fn} onMouseDown={(e) => e.preventDefault()}>{label}</button>
  )

  return (
    <div className="rich">
      <div className="rich__bar" role="toolbar" aria-label="Форматирование">
        {btn("B", "Жирный", () => wrap("**", "**", "жирный"), "rich__b--bold")}
        {btn("I", "Курсив", () => wrap("*", "*", "курсив"), "rich__b--it")}
        {btn("H", "Заголовок", () => lines(() => "## ", /^#{1,3}\s+/))}
        {btn("❝", "Цитата или стих", () => lines(() => "> ", /^>\s?/))}
        {btn("•", "Список", () => lines(() => "- ", /^[-*]\s+/))}
        {btn("1.", "Нумерованный список", () => lines((i) => `${i + 1}. `, /^\d+[.)]\s+/))}
        {btn("🔗", "Ссылка", link)}
        {btn("—", "Разделительная линия", rule)}
        {preview === "toggle" && <button type="button" className="rich__b rich__b--prev" aria-pressed={show} onClick={() => setShow(!show)} onMouseDown={(e) => e.preventDefault()}>{show ? "Скрыть предпросмотр" : "Предпросмотр"}</button>}
      </div>
      <div className={`rich__grid${preview === "toggle" ? " rich__grid--one" : ""}`}>
        <textarea ref={ta} className="rich__ta" value={value} rows={rows} onChange={(e) => onChange(e.target.value)} aria-label="Текст" spellCheck />
        {(preview === "side" || show) && <div className="rich__prev">
          <span className="rich__prev-t">Так будет на сайте</span>
          {value.trim() ? <div className="prose" dangerouslySetInnerHTML={{ __html: mdToHtml(value) }} /> : <p className="adm-hint">Начни писать слева.</p>}
        </div>}
      </div>
      <small className="rich__hint">Абзац отделяй пустой строкой. «## Заголовок», «&gt; цитата (Ин. 3:16)», «- пункт», «1. пункт», **жирный**, *курсив*, [текст](https://…). Стих из Библии («…» Ин. 3:16) оформляется цитатой сам.</small>
    </div>
  )
}
