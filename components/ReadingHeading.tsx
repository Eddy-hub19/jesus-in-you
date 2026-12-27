import Link from "next/link"
import styles from "./ReadingHeading.module.css"

// Different reading contexts get their own familiar Daniil pose and visual treatment.
function readingScene(back: string, label: string) {
  const context = (back + " " + label).toLowerCase()
  if (/bible|word|писание|библия|слово дня/.test(context)) return {kind:"scripture",image:"/img/daniil-reading-still.webp"}
  if (/books|книг/.test(context)) return {kind:"book",image:"/img/daniil-card-books-still.webp"}
  if (/testimon|story|свидетельств|истори/.test(context)) return {kind:"story",image:"/img/daniil-card-testimony.webp"}
  if (/sermons|ministry|проповед|служени/.test(context)) return {kind:"ministry",image:"/img/daniil-card-ministry-still.webp"}
  if (/faith|молитв|вер[аеы]/.test(context)) return {kind:"faith",image:"/img/daniil-role-prayer-still.webp"}
  return {kind:"article",image:"/img/daniil-thinking-still.webp"}
}

export default function ReadingHeading({ title, label, back, backLabel }: { title: string; label: string; back: string; backLabel: string }) {
  const scene = readingScene(back, label)
  return <header className={styles.header}>
    <Link href={back} className={styles.back}>← {backLabel}</Link>
    <div className={styles.masthead} data-reading-scene={scene.kind}>
      <div className={styles.words}><p>{label}</p><h1>{title}</h1></div>
      <div className={styles.art} aria-hidden="true"><img src={scene.image} alt="" width={160} height={160} decoding="async"/></div>
    </div>
  </header>
}
