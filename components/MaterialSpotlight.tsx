"use client"

import { useState, useRef } from "react"
import styles from "./MaterialSpotlight.module.css"

export type SpotlightItem = { key: string; kind: "post" | "book" | "sermon"; title: string; description: string; href: string; cover?: string }
type Lang = "ru" | "uk" | "it" | "en"
const labels = {
  ru: ["Витрина материалов", "Выберите формат и откройте заинтересовавший материал.", "Все", "Статьи", "Книги", "Проповеди", "Открыть материал", "Назад", "Вперёд", "Выбрать материал"],
  uk: ["Вітрина матеріалів", "Виберіть формат і відкрийте цікаві вам матеріали.", "Усі", "Статті", "Книги", "Проповіді", "Відкрити матеріал", "Назад", "Далі", "Вибрати матеріал"],
  it: ["Vetrina dei materiali", "Scegli un formato e apri il materiale che ti interessa.", "Tutti", "Articoli", "Libri", "Predicazioni", "Apri il materiale", "Indietro", "Avanti", "Scegli materiale"],
  en: ["Material spotlight", "Choose a format and open a resource that interests you.", "All", "Articles", "Books", "Sermons", "Open resource", "Previous", "Next", "Choose a resource"],
}
const kinds = ["post", "book", "sermon"] as const

function Artwork({ kind }: { kind: SpotlightItem["kind"] }) {
  return <svg viewBox="0 0 220 170" fill="none" aria-hidden="true" className={styles.art}>
    <circle cx="110" cy="85" r="64" stroke="currentColor" strokeOpacity=".22" strokeWidth="1.5"/>
    <circle cx="110" cy="85" r="51" stroke="currentColor" strokeOpacity=".3" strokeDasharray="3 5"/>
    {kind === "book" ? <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round"><path d="M66 54q22-7 44 7 22-14 44-7v56q-24-5-44 9-20-14-44-9z"/><path d="M110 61v58M76 67q14-3 25 4M76 78q14-3 25 4M119 71q12-7 25-4M119 82q12-7 25-4"/></g>
      : kind === "post" ? <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M82 42h40l18 19v66H82zM122 42v20h18M94 78h34M94 90h34M94 102h25"/></g>
      : <g stroke="currentColor" strokeWidth="3" strokeLinecap="round"><rect x="99" y="46" width="22" height="48" rx="11"/><path d="M89 78v4a21 21 0 0 0 42 0v-4M110 103v18M98 121h24M76 70v20M144 70v20"/></g>}
    <path d="M46 39v12m-6-6h12M171 116v10m-5-5h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
}

export default function MaterialSpotlight({ items, lang = "ru" }: { items: SpotlightItem[]; lang?: Lang }) {
  const [filter, setFilter] = useState<"all" | SpotlightItem["kind"]>("all")
  const [index, setIndex] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const t = labels[lang]
  const available = items.filter(item => filter === "all" || item.kind === filter)
  const current = available[index]
  const step = (delta: number) => setIndex(i => (i + delta + available.length) % available.length)
  if (!items.length) return null
  return <section className={styles.section} aria-labelledby="spotlight-title">
    <h2 id="spotlight-title">{t[0]}<span className="dot">.</span></h2><p>{t[1]}</p>
    <div className={styles.filters} aria-label={t[0]}>
      {(["all", ...kinds] as const).filter(k => k === "all" || items.some(i => i.kind === k)).map(k => <button key={k} type="button" aria-pressed={filter === k} onClick={() => { setFilter(k); setIndex(0) }}>{t[k === "all" ? 2 : 3 + kinds.indexOf(k)]}</button>)}
    </div>
    {current && <div className={styles.carousel}
      onKeyDown={e => { if (available.length > 1 && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); step(e.key === "ArrowLeft" ? -1 : 1) } }}>
      <article className={styles.panel} data-kind={current.kind}
        onTouchStart={e => { const p = e.touches[0]; start.current = { x: p.clientX, y: p.clientY } }}
        onTouchEnd={e => { const s = start.current, p = e.changedTouches[0]; start.current = null; if (!s || !p || available.length < 2) return; const dx = p.clientX - s.x; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(p.clientY - s.y)) step(dx < 0 ? 1 : -1) }}
        onTouchCancel={() => { start.current = null }}>
        <div className={styles.picture}>{current.cover ? <img src={current.cover} alt="" loading="lazy"/> : <Artwork kind={current.kind}/>}</div>
        <div className={styles.content} key={current.key}>
          <span className={styles.kind}>{t[3 + kinds.indexOf(current.kind)]}</span>
          <h3>{current.title}</h3>
          {current.description && <p>{current.description}</p>}
          <a className="btn btn--dark" href={current.href}>{t[6]} →</a>
        </div>
      </article>
      {available.length > 1 && <div className={styles.controls}>
        <button type="button" onClick={() => step(-1)} aria-label={t[7]}>←</button>
        <span aria-live="polite" aria-atomic="true">{index + 1} / {available.length}</span>
        <button type="button" onClick={() => step(1)} aria-label={t[8]}>→</button>
        <div className={styles.dots} aria-label={t[9]}>{available.map((item, i) => <button key={item.key} type="button" aria-label={item.title} aria-current={i === index ? "true" : undefined} onClick={() => setIndex(i)}/>)}</div>
      </div>}
    </div>}
  </section>
}
