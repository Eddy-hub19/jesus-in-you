import s from "./ReadingMeta.module.css"

export default function ReadingMeta({text}:{text:string}) {
  const words=text.replace(/<[^>]*>/g," ").replace(/&(?:\w+|#\d+);/g," ").trim().split(/\s+/).filter(Boolean).length
  if(!words)return null
  const minutes=Math.max(1,Math.ceil(words/200))
  return <span className={s.meta}>
    <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/></svg>Статья</span>
    <span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>≈ {minutes} мин</span>
  </span>
}
