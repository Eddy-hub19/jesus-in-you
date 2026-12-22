import Testimonies from "@/components/Testimonies"
import TikTokFeed from "@/components/TikTokFeed"
import { getPublishedTestimonies, TESTIMONY_PREFIX, authorOf } from "@/lib/questions"
import Posts from "@/components/Posts"
import Story from "@/components/Story"
import StorySection from "@/components/StorySection"
import { getStories } from "@/lib/stories"
import { getSections } from "@/lib/sections"
import type { Place } from "@/lib/story-types"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import CardArt from "@/components/CardArt"
import Slider from "@/components/Slider"
import QaSection from "@/components/QaSection"
import { getCards, getMinistryPhotos } from "@/lib/cards"
import { getTexts } from "@/lib/texts"
import { getGreeting } from "@/lib/greeting"
import GreetingPlayer from "@/components/GreetingPlayer"

const personalTestimonies = [
  {
    title: "Небесный Отец радуется моему служению",
    paragraphs: [
      "Ещё до того, как я начал проповедовать и служить в церкви, когда у меня ещё не было церкви, одному брату во Христе приснился сон. Он увидел меня с Библией в руках. Я проповедовал, а ещё он увидел Отца, Который смотрел на меня и радовался. Брат понимал, что это мой Небесный Отец.",
      "Для меня этот сон стал пророческим. Он напомнил мне, что, когда я проповедую, передо мной Господь. Я отвечаю перед Ним за то, что проповедую. Моим Судьёй будет Он. Мне не нужно бояться ошибок или того, что люди не одобрят меня. Мой Бог смотрит на меня и радуется.",
      "Сегодня я служу в церкви учителем Божьего Слова, развиваюсь в пастырском служении и служу как евангелист."
    ]
  },
  {
    title: "Ты моя радость",
    paragraphs: [
      "Однажды я сильно переживал отверженность и душевную боль. Я никому об этом не говорил, вышел из христианского чата и отдалился от людей. Сейчас я вижу, что тогда мне хотелось, чтобы меня заметили и пожалели. Я вырос без отца и долго нёс в себе эту боль.",
      "На следующее утро мне написала сестра во Христе. Ей приснилось, что огромный радужный ангел радовался, улыбался, показывал на меня в чате и громко восклицал «Ты моя радость! Ты моя радость!»",
      "Когда я услышал об этом сне, я понял, что не один. Небесный Отец заботится обо мне и любит меня, даже когда другие не знают о моей боли. Я верю, что Господь был со мной всё это время и исцеляет мои душевные раны Своим присутствием.",
      "Мне больше не нужно смотреть на жизнь через боль прошлого. Господь пришёл в мою жизнь, родил меня заново, и началась новая жизнь. Я — новое творение во Христе. Аминь, аллилуйя!"
    ]
  }
]

function isLessonBlock(title: string, body: string) {
  return /школа ученичества|академия|основы христианской веры|изучение божьего слова/i.test(title) || /начать обучение/i.test(body)
}

function PersonalTestimonies() {
  return (
    <section className="about" id="daniels-testimonies" aria-labelledby="daniels-testimonies-title">
      <div className="container">
        <div className="sec-head"><h2 id="daniels-testimonies-title">Мои свидетельства<span className="dot">.</span></h2></div>
        <div style={{display:"grid",gap:20}}>
          {personalTestimonies.map(({title, paragraphs}) => (
            <article className="story__card story__card--sage" key={title} style={{padding:24}}>
              <h3>{title}</h3>
              {paragraphs.map(p => <p key={p}>{p}</p>)}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export const revalidate = 60

export default async function Home() {
  const t = await getTexts()
  const cards = (await getCards()).filter(c => !/\/(academy|discipleship|faith-foundations|bible-study|school)(?:[\/?#]|$)|урок|школ|академ|изучение божьего слова/i.test(`${c.link} ${c.title}`))
  const photos = await getMinistryPhotos()
  const stories = await getStories()
  const sections = await getSections()
  const greeting = await getGreeting()
  const testimonies = (await getPublishedTestimonies()).map(q => ({id:q.id, text:q.question.slice(TESTIMONY_PREFIX.length), name:authorOf(q), note:q.answer}))
  const slot = (p: Place) =>
    [
      ...stories.flatMap((st, i) => ((st.place ?? "cards") === p && !isLessonBlock(st.title, st.body) ? [<StorySection story={st} index={i} key={i} />] : [])),
      ...sections.flatMap((sc, i) =>
        (sc.place ?? "about") === p && !isLessonBlock(sc.title, sc.body)
          ? [
              sc.theme && sc.theme !== "plain" ? (
                <section className="story" id={`section-${i + 1}`} aria-label={sc.title} key={`sec${i}`}>
                  <div className="container">
                    <div className={`story__card sec-card reveal${sc.theme !== "peach" ? ` story__card--${sc.theme}` : ""}`}>
                      <h2>{sc.title}</h2>
                      <Story text={sc.body} />
                    </div>
                  </div>
                </section>
              ) : (
                <section className="about" id={`section-${i + 1}`} aria-label={sc.title} key={`sec${i}`}>
                  <div className="container">
                    <div className="sec-head reveal"><h2>{sc.title}<span className="dot">.</span></h2></div>
                    <Story text={sc.body} />
                  </div>
                </section>
              ),
            ]
          : [],
      ),
    ]
  const about = t.about
  const purposeIndex = sections.findIndex(sc => sc.title.startsWith("Для чего создан"))
  return (
    <>
      <Sprite />
      <Header />

    <main className="homepage">
      
      <section className="hero" id={about ? "hero" : "about"} aria-labelledby="h1">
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
            <div className="float float--tl"><b>{t.float_tl_title}</b><span>{t.float_tl_sub}</span></div>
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
            <nav className="chips home-chips" aria-label="Быстрые переходы по сайту">
              {purposeIndex >= 0 && <a className="chip chip--gold" href={`#section-${purposeIndex + 1}`}>О проекте</a>}
              <a className="chip chip--cocoa" href="#about">Обо мне</a>
              {cards.length > 0 && <a className="chip chip--gold" href="#project-sections">Все разделы</a>}
              <a className="chip chip--coral" href="#story">История покаяния</a>
              <a className="chip chip--sage" href="#ministry">Моё служение</a>
              <a className="chip chip--plum" href="#connect-ministry">Молитва и связь</a>
              <a className="chip chip--sky" href="#blog">Блог</a>
              <a className="chip chip--plum" href="#questions">Анонимные вопросы</a>
              <a className="chip chip--coral" href="#testimonies">Свидетельства</a>
              <a className="chip chip--gold" href="/books">Книги</a>
              <a className="chip chip--plum" href="#tiktok">Видео TikTok</a>
              <a className="chip chip--sage" href="/media">Медиатека</a>
              <a className="chip chip--sky" href="#community-chat">Чат</a>
              <a className="chip chip--cocoa" href="#support">Поддержать</a>
            </nav>
            <div className="home-ornament" aria-hidden="true"><span /></div>
          </div>
        </div>
      </section>
      {greeting && <GreetingPlayer url={greeting.url} title={greeting.title} caption={greeting.caption} peaks={greeting.peaks} />}
      {slot("hero")}

      
      {cards.length > 0 && (
      <section className="cards" id="project-sections" aria-label="Разделы проекта">
        <div className="container">
          <Slider label="Разделы проекта" trackClass="cards__track">
          {cards.map((c, i) => (
            <article className="card" key={i}>
              <CardArt kind={c.art} img={c.artImg?.url} />
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              <a className="go card__link" href={c.link} aria-label={`Перейти: ${c.title}`}
                ><svg aria-hidden="true"><use href="#i-arrow" /></svg
              ></a>
            </article>
          ))}
          </Slider>
        </div>
      </section>
      )}

      
      {slot("cards")}

      
      {about && (
        <section className="about" id="about" aria-label="Обо мне">
          <div className="container">
            <div className="sec-head reveal"><h2>Обо мне<span className="dot">.</span></h2></div>
            <Story text={about} />
          </div>
        </section>
      )}
      {slot("about")}
      <section className="ministry" id="ministry" aria-labelledby="ministry-title">
        <div className="container">
          <div className={`ministry__card reveal${photos !== null && !photos.length ? " ministry__card--solo" : ""}`}>
            {photos === null ? (
              <img className="ministry__img" src="/img/ministry.jpg" alt="Разговор об Иисусе с молодыми людьми на городской площади в Италии" loading="lazy" />
            ) : photos.length ? (
              <div className="ministry__gal">
                <div className="ministry__gallery">
                  {photos.map((p) => (
                    <div className="mtile" key={p.path} style={{ gridColumn: `span ${p.c}`, gridRow: `span ${p.r}` }}>
                      <img src={p.url} alt="" loading="lazy" />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            <div className="ministry__body">
              <p className="label">Служение</p>
              <h2 id="ministry-title">{t.ministry_title}</h2>
              <Story text={t.ministry_text} />
              <a className="btn btn--dark" href="/ministry" style={{ marginTop: 16, alignSelf: "flex-start" }}>Подробнее о служении →</a>
            </div>
          </div>
        </div>
      </section>
      {slot("ministry")}
      <section id="connect-ministry" className="about" aria-labelledby="connect-title" style={{scrollMarginTop:100}}>
        <div className="container">
          <div className="sec-head"><div><h2 id="connect-title">Остаёмся на связи<span className="dot">.</span></h2><p>Молитва, встречи, новые материалы и духовный рост — выбери, что тебе сейчас нужно.</p></div></div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(min(100%, 260px), 1fr))",gap:16}}>
            <article className="story__card story__card--sage" style={{padding:24,display:"flex",flexDirection:"column",gap:12}}>
              <h3>Молитвенная поддержка</h3>
              <p>Если тебе нужна молитва, напиши Даниилу лично. Расскажи только то, чем готов поделиться. Не обязательно описывать всё подробно.</p>
              <a className="btn btn--dark" style={{marginTop:"auto",alignSelf:"flex-start"}} href={"https://t.me/daniilbielikov?text="+encodeURIComponent("Здравствуйте! Хотел(а) бы попросить о молитвенной поддержке.")}>Попросить о молитве ↗</a>
              <a className="textlink" href="/journal">Личный молитвенный дневник →</a>
            </article>
            <article className="story__card" style={{padding:24,display:"flex",flexDirection:"column",gap:12}}>
              <h3>Пригласить на служение</h3>
              <p>Молодёжная встреча, проповедь, совместное изучение Писания или евангелизация. Напиши о вашей общине, городе, формате и возможной дате — обсудим возможность встречи.</p>
              <a className="btn btn--dark" style={{marginTop:"auto",alignSelf:"flex-start"}} href={"https://t.me/daniilbielikov?text="+encodeURIComponent("Здравствуйте, Даниил! Хотим обсудить приглашение на служение.\nГород и община: \nФормат: \nПредполагаемая дата: ")}>Обсудить приглашение ↗</a>
            </article>
            <article className="story__card story__card--sage" style={{padding:24,display:"flex",flexDirection:"column",gap:12}}>
              <h3>Не пропускай новые материалы</h3>
              <p>Следи за публикациями, видео и новостями служения в социальных сетях. Подпишись там, где тебе удобнее.</p>
              <div className="chips" style={{marginTop:"auto",display:"flex",flexWrap:"wrap",gap:8}}><a className="btn btn--dark" href="https://t.me/cuoredidio">Telegram</a><a className="btn btn--dark" href="https://www.instagram.com/daniil.bielikov56">Instagram</a><a className="btn btn--dark" href="https://www.tiktok.com/@godsgracewithme">TikTok</a></div>
              <a className="textlink" href="/blog">Читать последние публикации →</a>
            </article>
            <article className="story__card" style={{padding:24,display:"flex",flexDirection:"column",gap:12}}>
              <img src="/img/logo-heart.png" width={64} height={64} alt="" style={{borderRadius:18}} />
              <h3>Христос в тебе на телефоне</h3>
              <p>Библия, планы чтения и избранные стихи рядом с тобой. Уже можно добавить сайт на главный экран. Отдельное мобильное приложение ещё готовится.</p>
              <a className="btn btn--dark" style={{marginTop:"auto",alignSelf:"flex-start"}} href="/install">Установить сайт как приложение →</a>
            </article>
          </div>
          <div style={{marginTop:24}}><h3>Материалы служения</h3><div className="chips" style={{marginTop:12,display:"flex",flexWrap:"wrap",gap:8}}><a className="btn btn--dark" href="/media?type=video">Смотреть видео</a><a className="btn btn--dark" href="/media?type=audio">Слушать аудио</a><a className="btn btn--dark" href="/media">Медиатека</a><a className="btn btn--dark" href="/books">Читать книги</a><a className="btn btn--dark" href="/blog">Размышления и статьи</a></div></div>
        </div>
      </section>

      <section className="blog" id="blog" aria-labelledby="blog-title">
        <div className="container">
          <div className="sec-head reveal">
            <div>
              <h2 id="blog-title">Блог<span className="dot">.</span></h2>
              <p>Статьи и заметки о жизни с Богом</p>
            </div>
            
            <a className="textlink" href="/blog">Все статьи <span aria-hidden="true">→</span></a>
          </div>

          <Posts /></div></section>
      <TikTokFeed />
      {slot("blog")}
      <QaSection />
      <Testimonies testimonies={testimonies} />
      <PersonalTestimonies />
      {slot("questions")}

      
      <section className="chat" id="community-chat" aria-label="Чаты">
        <div className="container">
          <a className="chatbar reveal" href="https://t.me/vstuplenie777_bot">
            <svg className="chatbar__ico" aria-hidden="true"><use href="#i-chat" /></svg>
            <span className="chatbar__t"><b>{t.chat_title}</b><span>{t.chat_text}</span></span>
            <span className="go" aria-hidden="true"><svg><use href="#i-arrow" /></svg></span>
          </a>
        </div>
      </section>
      {slot("support")}

    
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
      {slot("donate")}
      <section className="chatcta" aria-label="Чат">
        <div className="container">
          <div className="reveal">
            <a className="chatcta__card" href="https://t.me/vstuplenie777_bot" target="_blank" rel="noopener noreferrer">
              <span className="chatcta__ico" aria-hidden="true"><svg><use href="#i-chat" /></svg></span>
              <span className="chatcta__t">
                <h2>{t.chat_title}</h2>
                <p>{t.chat_text}</p>
              </span>
              <span className="chatcta__btn"><span className="chatcta__lbl">Войти в чат</span><svg aria-hidden="true"><use href="#i-arrow" /></svg></span>
            </a>
          </div>
        </div>
      </section>
      {slot("end")}
      <div className="container"><div className="home-ornament home-ornament--end" aria-hidden="true"><span /></div></div>

    </main>

      <Footer />
      <MainScript />
    </>
  )
}
