import styles from "./StorySection.module.css"
import CardArt from "@/components/CardArt"
import Story from "@/components/Story"
import { readingPreview } from "@/lib/reading-preview"
import type { Story as StoryData } from "@/lib/story-types"

const characters = ["/img/daniil-original-quiet.webp", "/img/daniil-original-think.webp", "/img/daniil-original-guide.webp"]

export default function StorySection({ story, index, primary = false }: { story: StoryData; index: number; primary?: boolean }) {
  const minutes = Math.max(1, Math.ceil(story.body.trim().split(/\s+/).length / 180))
  const preview = readingPreview(story.body)
  const palette = story.theme && story.theme !== "peach" ? story.theme : ["mint", "lilac", "blue", "peach"][index % 4]
  return (
    <section className={`story ${styles.section}`} id={primary ? "story" : `story-${index + 1}`} aria-labelledby={`story-title-${index}`}>
      <div className="container">
        <div className={`story__card ${styles.card} reveal`} data-palette={palette}>
          <div className={styles.decoration} aria-hidden="true" />
          <div className={`story__head ${styles.head}`}>
            <div className={styles.scene} data-story-character aria-hidden="true">
              <span className={styles.orbit} />
              <span className={styles.star}>✦</span>
              <span className={styles.starSmall}>✧</span>
              <img className={styles.character} src={characters[index % characters.length]} alt="" loading="lazy" width="440" height="440" />
              {story.art === "custom" && story.artImg ? (
                <span className={styles.badge}><img src={story.artImg.url} alt="" loading="lazy" /></span>
              ) : story.art && story.art !== "hill" ? (
                <span className={styles.badge}><CardArt kind={story.art} /></span>
              ) : null}
            </div>
            <div className={`story__main ${styles.main}`}>
              <p className={`label ${styles.label}`}>{primary ? "Личная история" : story.label}</p>
              <h2 id={`story-title-${index}`}>{story.title}</h2>
              {preview.long ? <p className="preview">{preview.excerpt}</p> : <div className="collapse" data-prev>
                <div>
                  <p className="preview">{story.preview}<button className="more" type="button" data-toggle aria-label="Читать дальше" aria-controls={`full-story-${index}`} aria-expanded="false">…</button></p>
                </div>
              </div>}
            </div>
          </div>
          <div className={`story__side ${styles.side}`}>
            {preview.long ? <a className="btn btn--outline" href={`/read/story/${index}`}>Читать историю подробнее →</a> : <button className="btn btn--outline" type="button" data-toggle aria-controls={`full-story-${index}`} aria-expanded="false">
              <span data-btn-t>Развернуть историю</span>
              <svg className="arr" width="18" height="18" aria-hidden="true"><use href="#i-up" /></svg>
            </button>}
            <span className="note"><svg aria-hidden="true"><use href="#i-doc" /></svg>{`Примерно ${minutes} мин чтения`}</span>
          </div>
          {primary && <a className={styles.testimonies} href="/my-testimonies">Другие мои свидетельства →</a>}
          {!preview.long && <div className="collapse is-closed full" id={`full-story-${index}`} data-full role="region" aria-label="Полный текст истории">
            <div><Story text={story.body} /></div>
          </div>}
        </div>
      </div>
    </section>
  )
}
