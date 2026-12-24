import Link from "next/link"
import { fmt, plain, type Post } from "@/lib/posts"
import styles from "./RelatedArticles.module.css"

export default function RelatedArticles({ posts, matched }: { posts: Post[]; matched: boolean }) {
  if (!posts.length) return null
  return <section className={styles.section} aria-labelledby="related-title">
    <div className={styles.heading}>
      <div><p className={styles.eyebrow}>Блог · Чтение</p><h2 id="related-title">{matched ? "По теме и рядом" : "Другие статьи"}</h2></div>
      <Link href="/blog" className="textlink">Все статьи →</Link>
    </div>
    <div className={styles.grid}>
      {posts.map((post, index) => {
        const excerpt = plain(post.html)
        const title = post.title?.trim() || (excerpt.length > 72 ? excerpt.slice(0, 72).replace(/\s+\S*$/, "") + "…" : excerpt) || "Материал блога"
        const photo = post.media.find(m => m.type === "photo" && m.url)?.url
        return <Link key={post.id} href={"/blog/" + post.id} className={styles.card}>
          <div className={styles.visual} data-tone={index} aria-hidden="true">
            {photo ? <img src={photo} alt="" loading="lazy" /> : <svg viewBox="0 0 160 80" fill="none">
              <g stroke="currentColor" opacity=".35"><circle cx="80" cy="40" r="31"/><circle cx="80" cy="40" r="38"/><path d="M0 65Q40 20 80 46T160 24M0 74Q40 29 80 55T160 33"/></g>
              <path d="M55 29q13-5 25 4 12-9 25-4v24q-13-5-25 4-12-9-25-4zM80 33v24" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
            </svg>}
          </div>
          <div className={styles.body}><time dateTime={post.at}>{fmt(post.at)}</time><h3>{title}</h3><span>Читать статью →</span></div>
        </Link>
      })}
    </div>
  </section>
}
