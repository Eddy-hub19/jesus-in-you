import Posts from "@/components/Posts"
import Story from "@/components/Story"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import CardArt from "@/components/CardArt"
import { getCards, getMinistryPhotos } from "@/lib/cards"
import { getTexts } from "@/lib/texts"

export const revalidate = 60 // короткий ISR; плюс revalidatePath из админки и webhook

export default async function Home() {
  const t = await getTexts()
  const cards = await getCards()
  const photos = await getMinistryPhotos()
  const about = t.about
  return (
    <>
      <Sprite />
      <Header />

    <main>
      
      <section className="hero" id="about" aria-labelledby="h1">
        <div className="container hero__grid">
          <div className="hero__art reveal">
            <div className="hero__tilt">
            <div className="halo" aria-hidden="true"></div>
            <div className="disc">
              
              <div className="ph" aria-hidden="true">
                <svg viewBox="0 0 200 170" fill="none">
                  <path
                    d="M100 60c-22-24-58-6-44 24 10 20 34 34 44 42 10-8 34-22 44-42 14-30-22-48-44-24Z"
                    fill="#E7745A"
                    opacity=".85"
                  />
                  <circle cx="100" cy="140" r="16" fill="#fff" opacity=".6" />
                </svg>
                <span>Здесь будет иллюстрация</span><small>img/hero.png</small>
              </div>
              <img
                src="img/hero.jpg"
                alt="Улыбающийся юноша с кубком; над ним ладони, держащие сердце" data-art
                loading="eager"
              />
            </div>
            <div className="float float--tl">
              <b>{t.float_tl_title}</b><span>{t.float_tl_sub}</span>
            </div>
            <div className="float float--br"><b>{t.float_br_title}</b><span>{t.float_br_sub}</span></div>
            </div>
          </div>

          <div className="hero__text reveal">
            <span className="tag">Вера · Жизнь · Служение</span>
            <h1 id="h1">Христос<br />в тебе<span className="dot">.</span></h1>
            <p className="hero__sub">{t.hero_sub}</p>
            <div className="hero__cta">
              <a className="btn btn--lg btn--accent" href="#story"
                >Моя история
                <span className="circ"
                  ><svg aria-hidden="true"><use href="#i-arrow" /></svg></span
              ></a>
              
              <a className="btn btn--lg btn--dark" href="https://t.me/cuoredidio"
                ><svg className="ico" aria-hidden="true"><use href="#i-chat" /></svg> Заходите в чат
                <span className="circ" style={{ background: "rgba(255, 255, 255, 0.14)" }}
                  ><svg aria-hidden="true"><use href="#i-arrow" /></svg></span
              ></a>
            </div>
            <nav className="chips" aria-label="Быстрые ссылки">
              <a className="chip" href="#story">История покаяния</a>
              <a className="chip" href="#ministry">Моё служение</a>
              <a className="chip" href="#blog">Блог</a>
              <a className="chip" href="#support">Поддержать</a>
            </nav>
          </div>
        </div>
      </section>

      
      {cards.length > 0 && (
      <section className="cards" aria-label="Разделы проекта">
        <div className="container cards__grid">
          {cards.map((c, i) => (
            <article className="card reveal" key={i}>
              <CardArt kind={c.art} img={c.artImg?.url} />
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              <a className="go card__link" href={c.link} aria-label={`Перейти: ${c.title}`}
                ><svg aria-hidden="true"><use href="#i-arrow" /></svg
              ></a>
            </article>
          ))}
        </div>
      </section>
      )}

      
      <section className="story" id="story" aria-labelledby="story-title">
        <div className="container">
          <div className="story__card reveal">
            <div className="story__head">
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
              <div className="story__main">
                <p className="label">История покаяния</p>
                <h2 id="story-title">Как я встретил Иисуса</h2>
                <div className="collapse" id="preview-wrap">
                  <div>
                    <p className="preview">{t.story_preview}<button
                        className="more"
                        type="button" data-toggle
                        aria-label="Читать дальше"
                        aria-controls="full-story"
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
                id="story-btn" data-toggle
                aria-controls="full-story"
                aria-expanded="false"
              >
                <span id="story-btn-t">Развернуть историю</span>
                <svg className="arr" width="18" height="18" aria-hidden="true"><use href="#i-up" /></svg>
              </button>
              <span className="note"
                ><svg aria-hidden="true"><use href="#i-doc" /></svg>Длинный рассказ внутри</span
              >
            </div>

            <div className="collapse is-closed full" id="full-story" role="region" aria-label="Полный текст истории">
              <div>
                <Story text={t.story_full} /></div></div>
          </div>
        </div>
      </section>

      
      {about && (
        <section className="about" aria-label="Обо мне">
          <div className="container">
            <div className="sec-head reveal"><h2>Обо мне<span className="dot">.</span></h2></div>
            <Story text={about} />
          </div>
        </section>
      )}
      <section className="ministry" id="ministry" aria-labelledby="ministry-title">
        <div className="container">
          <div className="ministry__card reveal">
            {photos.length ? (
              <div className="ministry__gal">
                <div className="ministry__gallery">
                  {photos.map((p) => (
                    <div className="mtile" key={p.path} style={{ gridColumn: `span ${p.c}`, gridRow: `span ${p.r}` }}>
                      <img src={p.url} alt="" loading="lazy" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <img className="ministry__img" src="/img/ministry.jpg" alt="Разговор об Иисусе с молодыми людьми на городской площади в Италии" loading="lazy" />
            )}
            <div className="ministry__body">
              <p className="label">Служение</p>
              <h2 id="ministry-title">{t.ministry_title}</h2>
              <Story text={t.ministry_text} />
            </div>
          </div>
        </div>
      </section>
      <section className="blog" id="blog" aria-labelledby="blog-title">
        <div className="container">
          <div className="sec-head reveal" id="lessons">
            <div>
              <h2 id="blog-title">Блог<span className="dot">.</span></h2>
              <p>Статьи и заметки о жизни с Богом</p>
            </div>
            
            <a className="textlink" href="/blog">Все статьи <span aria-hidden="true">→</span></a>
          </div>

          <Posts /></div></section>

      
      <section className="chat" aria-label="Чаты">
        <div className="container">
          <a className="chatbar reveal" href="https://t.me/cuoredidio">
            <svg className="chatbar__ico" aria-hidden="true"><use href="#i-chat" /></svg>
            <span className="chatbar__t"><b>{t.chat_title}</b><span>{t.chat_text}</span></span>
            <span className="go" aria-hidden="true"><svg><use href="#i-arrow" /></svg></span>
          </a>
        </div>
      </section>

    
    <section className="support" id="support" aria-labelledby="support-title">
        <div className="container">
          <div className="support__card reveal">
            <div className="support__main">
            <h2 id="support-title">{t.support_title}</h2>
            <p>{t.support_text}</p>
            <ul className="support__list">
              {t.support_details.split("\n").filter((l) => l.trim()).map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
            </div>
            <img className="support__qr" src="/img/paypal-qr.jpg" alt="QR-код для оплаты через PayPal" width="600" height="600" loading="lazy" />
          </div>
        </div>
      </section>

    </main>

      <Footer />
      <MainScript />
    </>
  )
}
