"use client"
import { useMemo, useState } from "react"
type Kind = "sermon" | "book" | "post"
export type LibraryItem = { key: string; title: string; description: string; href: string; kind: Kind }
type Lang = "ru" | "uk" | "it" | "en"
const labels = {
  ru: { title: "Библиотека служения", lead: "Ищите среди проповедей, книг и заметок.", search: "Поиск по названию и описанию", all: "Все", sermon: "Проповеди", book: "Книги", post: "Заметки", topics: "Темы", empty: "По вашему запросу ничего не найдено.", reset: "Сбросить фильтры", more: "Показать ещё", found: "Найдено" },
  uk: { title: "Бібліотека служіння", lead: "Шукайте серед проповідей, книг і нотаток.", search: "Пошук за назвою та описом", all: "Усі", sermon: "Проповіді", book: "Книги", post: "Нотатки", topics: "Теми", empty: "Нічого не знайдено.", reset: "Скинути фільтри", more: "Показати ще", found: "Знайдено" },
  it: { title: "Biblioteca del ministero", lead: "Cerca tra predicazioni, libri e appunti.", search: "Cerca per titolo e descrizione", all: "Tutti", sermon: "Predicazioni", book: "Libri", post: "Appunti", topics: "Temi", empty: "Nessun risultato.", reset: "Azzera filtri", more: "Mostra altro", found: "Risultati" },
  en: { title: "Ministry library", lead: "Search sermons, books and notes.", search: "Search titles and descriptions", all: "All", sermon: "Sermons", book: "Books", post: "Notes", topics: "Topics", empty: "No results found.", reset: "Reset filters", more: "Show more", found: "Results" }
}
const topics = [
  { key: "grace", names: ["Благодать", "Благодать", "Grazia", "Grace"], words: ["благодат", "grazia", "grace"] },
  { key: "faith", names: ["Вера", "Віра", "Fede", "Faith"], words: ["вера", "веры", "вере", "веру", "віра", "віри", "fede", "faith"] },
  { key: "prayer", names: ["Молитва", "Молитва", "Preghiera", "Prayer"], words: ["молит", "preghiera", "prayer"] },
  { key: "love", names: ["Любовь", "Любов", "Amore", "Love"], words: ["любов", "amore", "love"] },
  { key: "healing", names: ["Исцеление", "Зцілення", "Guarigione", "Healing"], words: ["исцелен", "зцілен", "guarigione", "healing"] },
  { key: "christ", names: ["Жизнь во Христе", "Життя у Христі", "Vita in Cristo", "Life in Christ"], words: ["христе", "христа", "христі", "cristo", "christ"] }
]
const langIndex = { ru: 0, uk: 1, it: 2, en: 3 }
const normalize = (s: string) => s.toLocaleLowerCase().replace(/ё/g, "е").normalize("NFC").trim()
export default function MinistryLibrary({ items, lang }: { items: LibraryItem[]; lang: Lang }) {
  const t = labels[lang]
  const [query, setQuery] = useState("")
  const [kind, setKind] = useState<Kind | "all">("all")
  const [topic, setTopic] = useState("")
  const [limit, setLimit] = useState(24)
  const indexed = useMemo(() => items.map(item => ({ ...item, haystack: normalize(item.title + " " + item.description) })), [items])
  const filtered = useMemo(() => {
    const words = normalize(query).split(/\s+/).filter(Boolean)
    const selected = topics.find(x => x.key === topic)
    return indexed.filter(item => (kind === "all" || item.kind === kind) && words.every(w => item.haystack.includes(w)) && (!selected || selected.words.some(w => item.haystack.includes(w))))
  }, [indexed, query, kind, topic])
  function reset() { setQuery(""); setKind("all"); setTopic(""); setLimit(24) }
  return <section id="library" className="ministry-library hub-section" aria-labelledby="library-title">
    <style>{".ministry-library .library-panel{border:1px solid var(--line);border-radius:20px;padding:clamp(14px,3vw,26px);background:var(--card)}.ministry-library input{width:100%;box-sizing:border-box;font:inherit;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink)}.ministry-library .library-filters{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.ministry-library button{font:inherit;cursor:pointer;border:1px solid var(--line);border-radius:20px;padding:7px 13px;background:var(--card);color:var(--ink)}.ministry-library button[aria-pressed=true]{background:#315c83;color:white;border-color:#315c83}.ministry-library .library-kind{font-size:.85em}.ministry-library .library-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px;list-style:none;padding:0}.ministry-library .library-results li{border:1px solid var(--line);border-radius:16px;padding:14px;background:var(--card)}.ministry-library .library-results h3{margin:5px 0}.ministry-library .library-results p{margin:6px 0}"}</style>
    <h2 id="library-title">{t.title}</h2><p>{t.lead}</p>
    <div className="library-panel">
      <label htmlFor="ministry-library-search">{t.search}</label>
      <input id="ministry-library-search" type="search" value={query} onChange={e => { setQuery(e.target.value); setLimit(24) }}/>
      <div className="library-filters" aria-label={t.all}>
        {(["all", "sermon", "book", "post"] as const).map(k => <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setLimit(24) }}>{t[k]}</button>)}
      </div>
      <p>{t.topics}</p><div className="library-filters">
        {topics.map(x => <button key={x.key} type="button" aria-pressed={topic === x.key} onClick={() => { setTopic(topic === x.key ? "" : x.key); setLimit(24) }}>{x.names[langIndex[lang]]}</button>)}
      </div>
      <p role="status" aria-live="polite">{t.found} · {filtered.length}</p>
      {(query || kind !== "all" || topic) && <button type="button" onClick={reset}>{t.reset}</button>}
    </div>
    {filtered.length ? <ul className="library-results">{filtered.slice(0, limit).map(item => <li key={item.key}><span className="library-kind">{t[item.kind]}</span><h3><a href={item.href}>{item.title}</a></h3>{item.description && <p>{item.description}</p>}</li>)}</ul> : <p>{t.empty}</p>}
    {filtered.length > limit && <button type="button" onClick={() => setLimit(n => n + 24)}>{t.more}</button>}
  </section>
}
