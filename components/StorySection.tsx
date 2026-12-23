import styles from "./StorySection.module.css"
import CardArt from "@/components/CardArt"
import Story from "@/components/Story"
import type { Story as StoryData } from "@/lib/story-types"

export default function StorySection({ story, index, primary = false }: { story: StoryData; index: number; primary?: boolean }) {
  const minutes = Math.max(1, Math.ceil(story.body.trim().split(/\s+/).length / 180))
  return (
      <section className={primary ? `story ${styles.primary}` : "story"} id={primary ? "story" : `story-${index + 1}`} aria-labelledby={`story-title-${index}`}>
        <div className="container">
          <div className={`story__card reveal${story.theme && story.theme !== "peach" ? ` story__card--${story.theme}` : ""}`}>
            <div className="story__head">
              {story.art === "custom" && story.artImg ? (
                <div className="story__art"><img className="ok" src={story.artImg.url} alt="" loading="lazy" /></div>
              ) : story.art && story.art !== "hill" ? (
                <div className="story__art"><CardArt kind={story.art} /></div>
              ) : (
              <div className="story__art">
                
                <svg viewBox="0 0 190 120" aria-hidden="true">
                  <g stroke="#F0B25E" strokeWidth="3" strokeLinecap="round">
                    <path d="M95 6v12M62 16l6 10M128 16l-6 10M38 36l9 6M152 36l-9 6" />
                  </g>
                  <path d="M8 116c18-34 46-52 87-52s70 18 87 52Z" fill="#B7A48C" />
                  <path
                    d="M88 116c-24-10 18-18-6-30s34-12 22-26"
                    fill="none"
                    stroke="#FFF1E4"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <path d="M95 30v36M84 42h22" stroke="#7B5E45" strokeWidth="4.500" strokeLinecap="round" />
                </svg>
                <img
                  src="img/story-wide.png"
                  alt="Холм с крестом, дорога и лучи света" data-art
                  loading="lazy"
                />
              </div>
              )}
              <div className="story__main">
                <p className="label">{primary ? "Личная история" : story.label}</p>
                <h2 id={`story-title-${index}`}>{story.title}</h2>
                <div className="collapse" data-prev>
                  <div>
                    <p className="preview">{story.preview}<button
                        className="more"
                        type="button" data-toggle
                        aria-label="Читать дальше"
                        aria-controls={`full-story-${index}`}
                        aria-expanded="false"
                      >
                        …
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="story__side">
              <button
                className="btn btn--outline"
                type="button"
                data-toggle
                aria-controls={`full-story-${index}`}
                aria-expanded="false"
              >
                <span data-btn-t>Развернуть историю</span>
                <svg className="arr" width="18" height="18" aria-hidden="true"><use href="#i-up" /></svg>
              </button>
              <span className="note"
                ><svg aria-hidden="true"><use href="#i-doc" /></svg>{primary ? `Примерно ${minutes} мин чтения` : "Длинный рассказ внутри"}</span
              >
            </div>

            {primary && <a className={styles.testimonies} href="/my-testimonies">Другие мои свидетельства →</a>}
            <div className="collapse is-closed full" id={`full-story-${index}`} data-full role="region" aria-label="Полный текст истории">
              <div>
                <Story text={story.body} /></div></div>
          </div>
        </div>
      </section>
  )
}
