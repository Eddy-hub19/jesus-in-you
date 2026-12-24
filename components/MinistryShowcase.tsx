import type { Photo } from "@/lib/cards"
import { getMediaItem, recentPublicSermons } from "@/lib/media-item"
import FeaturedSermon from "./FeaturedSermon"
import IllustratedJourney from "./IllustratedJourney"
import MinistryGallery from "./MinistryGallery"
import styles from "./MinistryShowcase.module.css"

export default async function MinistryShowcase({ photos }: { photos: Photo[] | null }) {
  const sermons = await recentPublicSermons()
  const featured = sermons[0] ? await getMediaItem(sermons[0].id).catch(() => null) : null
  const gallery = photos === null ? [{ src: "/img/ministry.jpg", alt: "Беседа о вере на городской площади", download:"/img/ministry.jpg" }] : photos.map((p, i) => ({ src: p.url, alt: `Фотография служения ${i + 1}`, download:"/api/download/gallery/"+i }))
  return <section className={styles.showcase} aria-label="Путь и жизнь служения">
    <div className="container">
      <IllustratedJourney />
      {gallery.length > 0 && <section className={styles.life} id="life-gallery" aria-labelledby="life-title">
        <p className="label">Фотогалерея</p>
        <h2 id="life-title">Жизнь служения<span className="dot">.</span></h2>
        <p className={styles.intro}>Фотографии встреч и общения.</p>
        <MinistryGallery photos={gallery.slice(0, 6)} />
        <p><a className="textlink" href="/gallery">Открыть всю галерею →</a></p>
      </section>}
      {sermons[0] && <FeaturedSermon id={sermons[0].id} title={sermons[0].title}
        scripture={sermons[0].scripture} kind={sermons[0].kind as "video" | "audio"}
        url={featured && !featured.hidden ? featured.url : undefined} uploaded={!!featured?.path} />}
    </div>
  </section>
}
