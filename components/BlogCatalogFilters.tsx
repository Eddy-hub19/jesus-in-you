import Link from "next/link"
import styles from "./BlogCatalogFilters.module.css"

export const blogTypes = [
  ["all", "Все материалы"], ["text", "Тексты"], ["photo", "С фотографиями"], ["video", "С видео"],
] as const
export type BlogType = typeof blogTypes[number][0]

export function blogUrl(type: BlogType, query: string, page = 1, source?: "telegram") {
  const params = new URLSearchParams()
  if (source) params.set("source", source)
  if (type !== "all") params.set("type", type)
  if (query) params.set("q", query)
  if (page > 1) params.set("page", String(page))
  return "/blog" + (params.size ? "?" + params.toString() : "")
}

export default function BlogCatalogFilters({ type, query, source }: { type: BlogType; query: string; source?: "telegram" }) {
  return <div className={styles.filters}>
    <form action="/blog" method="get" role="search" className={styles.search}>
      <label htmlFor="blog-query">Поиск по блогу</label>
      <div><input id="blog-query" type="search" name="q" defaultValue={query} placeholder="Название или слово из статьи" maxLength={100} />
      {source && <input type="hidden" name="source" value={source} />}
      {type !== "all" && <input type="hidden" name="type" value={type} />}
      <button className="btn btn--dark" type="submit">Найти →</button></div>
    </form>
    <nav aria-label="Виды материалов" className={styles.types}>
      {blogTypes.map(([key, label]) => <Link key={key} href={blogUrl(key, query, 1, source)} aria-current={key === type ? "page" : undefined}>{label}</Link>)}
    </nav>
    {(query || type !== "all") && <Link className="textlink" href={blogUrl("all", "", 1, source)}>Сбросить фильтры →</Link>}
  </div>
}
