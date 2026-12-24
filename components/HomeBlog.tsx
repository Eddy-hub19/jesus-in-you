import Link from "next/link"
import { fmt, loadRecentPosts, plain } from "@/lib/posts"
import styles from "./HomeBlog.module.css"
import ReadingMeta from "./ReadingMeta"

function Ornament({ variant }: { variant: number }) {
  return <svg viewBox="0 0 240 120" className={styles.art} fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.1" opacity=".34">
      <path d="M-20 100Q45 12 135 51T265 8M-20 112Q45 24 135 63T265 20M-20 124Q45 36 135 75T265 32M-20 136Q45 48 135 87T265 44M-20 148Q45 60 135 99T265 56"/>
    </g>
    <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      {variant === 0 ? <path d="M174 73s-21-12-21-25c0-12 15-16 21-4 6-12 21-8 21 4 0 13-21 25-21 25Z"/> :
        variant === 1 ? <path d="M174 27v48m-15-34h30"/> :
        <path d="M151 62q17 4 28-8 4-5 8-7l10 2-9 5q-7 22-29 17l-9 5 5-10-12-11 20 5m5-4q-3-15-17-24 18 2 28 15"/>}
    </g>
  </svg>
}

export default async function HomeBlog() {
  const posts = await loadRecentPosts(3).catch(() => [])
  if (!posts.length) return <p className="posts-empty">Новые статьи появятся здесь после публикации.</p>
  return <div className={styles.grid}>
    {posts.map((post, index) => {
      const excerpt = plain(post.html)
      const preview = excerpt.length > 420 ? excerpt.slice(0, 420).replace(/\s+\S*$/, "") + "…" : excerpt
      const title = post.title?.trim() || (excerpt.length > 72 ? excerpt.slice(0, 72).replace(/\s+\S*$/, "") + "…" : excerpt) || "Материал блога"
      const photo = post.media.find(m => m.type === "photo" && m.url)?.url
      return <Link href={"/blog/" + post.id} className={styles.card} key={post.id} data-tone={index}>
        <div className={styles.visual}>{photo ? <img src={photo} alt="" loading="lazy" /> : <Ornament variant={index} />}</div>
        <div className={styles.body}>
          <time dateTime={post.at}>{fmt(post.at)}</time>
          <h3>{title}</h3>
          <ReadingMeta text={excerpt}/>
          {excerpt && excerpt !== title && <p>{preview}</p>}
          <span className={styles.read}>Читать статью <span aria-hidden="true">→</span></span>
        </div>
      </Link>
    })}
  </div>
}
