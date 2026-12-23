import type { Photo } from "@/lib/cards"
import { recentPublicSermons } from "@/lib/media-item"
import MinistryGallery from "./MinistryGallery"
import styles from "./MinistryShowcase.module.css"

const stages = [
  { title: "Встреча со Христом", text: "Как началось моё хождение с Богом.", href: "/#story" },
  { title: "Жизнь в церкви", text: "Община и путь в ученичестве.", href: "/ministry" },
  { title: "Служение людям", text: "Молодёжь, проповедь и евангелизация.", href: "/ministry-hub" },
  { title: "Книги и свидетельства", text: "Истории и материалы для чтения.", href: "/my-testimonies" },
]

export default async function MinistryShowcase({ photos }: { photos: Photo[] | null }) {
  const sermons = await recentPublicSermons()
  const gallery = photos === null ? [{ src: "/img/ministry.jpg", alt: "Беседа о вере на городской площади" }] : photos.map((p, i) => ({ src: p.url, alt: `Фотография служения ${i + 1}` }))
  return <section className={styles.showcase} aria-label="Путь и жизнь служения">
    <div className="container">
      <section id="ministry-path" className={styles.path} aria-labelledby="ministry-path-title">
        <p className="label">История · служение</p>
        <h2 id="ministry-path-title">Мой путь со Христом<span className="dot">.</span></h2>
        <p className={styles.intro}>Несколько сторон моего пути. О каждой можно прочитать подробнее.</p>
        <ol className={styles.stages}>
          {stages.map((s, i) => <li key={s.href}>
            <span className={styles.number} aria-hidden="true">0{i + 1}</span>
            <h3>{s.title}</h3><p>{s.text}</p>
            <a className="textlink" href={s.href}>Подробнее →</a>
          </li>)}
        </ol>
      </section>
      {gallery.length > 0 && <section className={styles.life} aria-labelledby="life-title">
        <p className="label">Фотогалерея</p>
        <h2 id="life-title">Жизнь служения<span className="dot">.</span></h2>
        <p className={styles.intro}>Фотографии встреч и общения.</p>
        <MinistryGallery photos={gallery} />
      </section>}
      {sermons.length > 0 && <section className={styles.feature} aria-labelledby="featured-sermon-title">
        <div><p className="label">Материал служения</p><h2 id="featured-sermon-title">{sermons[0].title}</h2>
          {sermons[0].scripture && <p>{sermons[0].scripture}</p>}
        </div>
        <a className="btn btn--dark" href={"/media/item/" + sermons[0].id}>{sermons[0].kind === "video" ? "Смотреть проповедь" : "Слушать проповедь"} →</a>
      </section>}
    </div>
  </section>
}
