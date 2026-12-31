import ProfileLinks from "@/components/ProfileLinks"
import PersonalShelf from "@/components/PersonalShelf"
import HomeChapterNav from "@/components/HomeChapterNav"
import FlowDivider from "@/components/FlowDivider"
import VisualGuide from "@/components/VisualGuide"
import DiscoveryNav from "@/components/DiscoveryNav"
import { ReadingHistory } from "@/components/ReadingHistory"
import discoveryStyles from "@/components/Discovery.module.css"
import HeroContours from "@/components/HeroContours"
import type { Metadata } from "next"
import ShareSite from "@/components/ShareSite"
import BooksShowcase from "@/components/BooksShowcase"
import { getBooks } from "@/lib/books"
import ChurchDirections from "@/components/ChurchDirections"
import HomeNavigation from "@/components/HomeNavigation"
import FeaturedAudio from "@/components/FeaturedAudio"
import Testimonies from "@/components/Testimonies"
import { getPublishedTestimonies, TESTIMONY_PREFIX, authorOf } from "@/lib/questions"
import HomeTextPreview from "@/components/HomeTextPreview"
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
import MinistryShowcase from "@/components/MinistryShowcase"
import MinistryTimeline from "@/components/MinistryTimeline"
import SiteIntroduction from "@/components/SiteIntroduction"
import SectionFlipCard from "@/components/SectionFlipCard"
import showcaseStyles from "@/components/MinistryShowcase.module.css"
import VisitorRoutes from "@/components/VisitorRoutes"
import HomeQuickLinks from "./HomeQuickLinks"

function isLessonBlock(title: string, body: string) {
  return /школа ученичества|академия|основы христианской веры|изучение божьего слова/i.test(title) || /начать обучение/i.test(body)
}

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { type: "website", locale: "ru_RU", siteName: "Христос в тебе", url: "/" } }

export const revalidate = 60

export default async function Home() {
  // Independent public reads share one wait instead of a sequential waterfall.
  const [books, t, allCards, photos, stories, sections, greeting, publishedTestimonies] = await Promise.all([
    getBooks(), getTexts(), getCards(), getMinistryPhotos(), getStories(),
    getSections(), getGreeting(), getPublishedTestimonies(),
  ])
  const cards = allCards.filter(c => !/\/(academy|discipleship|faith-foundations|bible-study|school)(?:[\/?#]|$)|урок|школ|академ|изучение божьего слова/i.test(`${c.link} ${c.title}`))
  const testimonies = publishedTestimonies.map(q => ({id:q.id, text:q.question.slice(TESTIMONY_PREFIX.length), name:authorOf(q), note:q.answer}))
  const primaryStoryIndex = stories.findIndex(st => /как я встретил иисуса/i.test(st.title) && !isLessonBlock(st.title, st.body))
  const slot = (p: Place) =>
    [
      ...stories.flatMap((st, i) => (i !== primaryStoryIndex && (st.place ?? "cards") === p && !isLessonBlock(st.title, st.body) ? [<StorySection story={st} index={i} key={i} />] : [])),
      ...sections.flatMap((sc, i) =>
        (sc.place ?? "about") === p && !isLessonBlock(sc.title, sc.body)
          ? [
              sc.theme && sc.theme !== "plain" ? (
                <section className="story" id={`section-${i + 1}`} aria-label={sc.title} key={`sec${i}`}>
                  <div className="container">
                    <div className={`story__card sec-card reveal${sc.theme !== "peach" ? ` story__card--${sc.theme}` : ""}`}>
                      <h2>{sc.title}</h2>
                      <HomeTextPreview text={sc.body} href={`/read/section/${i}`} />
                    </div>
                  </div>
                </section>
              ) : (
                <section className="about" id={`section-${i + 1}`} aria-label={sc.title} key={`sec${i}`}>
                  <div className="container">
                    <div className="sec-head reveal"><h2>{sc.title}<span className="dot">.</span></h2></div>
                    <HomeTextPreview text={sc.body} href={`/read/section/${i}`} />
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
      <SiteIntroduction />

    <main className="homepage">
      <style>{".home-extra{width:min(100% - 32px,1120px);margin:14px auto;border:1px solid var(--line);border-radius:20px;background:var(--card);color:var(--ink);scroll-margin-top:155px}.home-extra>summary{cursor:pointer;padding:18px;font-weight:750;font-size:clamp(17px,2.4vw,21px);color:var(--ink)}.home-extra>summary:focus-visible{outline:2px solid var(--accent-ink);outline-offset:3px;border-radius:20px}.home-extra[open] .reveal{opacity:1;transform:none;transition:none}.home-extra .home-featured__head{padding-right:36px}.home-extra :is(section,[id]){scroll-margin-top:155px}"}</style>
      
      <style>{".homepage .hero-orbit{position:absolute;inset:1%;width:98%;height:98%;z-index:1;pointer-events:none;overflow:visible;fill:#81532d;animation:hero-orbit-turn 75s linear infinite}.homepage .hero-orbit text{font-family:inherit;font-weight:650;letter-spacing:.35px}.homepage .hero-botanical{position:absolute;inset:-3%;width:106%;height:106%;z-index:2;pointer-events:none;overflow:visible}.homepage .hero-botanical__sprig{transform-box:fill-box;transform-origin:center;animation:hero-sprig-sway 6s ease-in-out infinite}.homepage .hero-botanical__sprig--second{animation-delay:-3s}.homepage .hero-botanical__cross{transform-box:fill-box;transform-origin:center;animation:hero-cross-glow 5s ease-in-out infinite}.homepage .hero-botanical__cross--second{animation-delay:-2.5s}.homepage .float{z-index:3}.homepage .motion-control{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:var(--muted-strong);cursor:pointer}.homepage .motion-control input{accent-color:#527d68;width:16px;height:16px}.homepage .home-ornament span{animation:ornament-shimmer 5s ease-in-out infinite}.homepage .home-featured__head{position:relative;padding-right:48px}.homepage .home-featured__head::after{content:\"\";position:absolute;right:4px;top:3px;width:32px;height:32px;opacity:.65;background:linear-gradient(#ae8958,#ae8958) center/2px 90% no-repeat,linear-gradient(#ae8958,#ae8958) center 30%/70% 2px no-repeat;animation:ornament-shimmer 5s ease-in-out infinite}.homepage .home-featured__grid .card{transition:transform .25s ease,box-shadow .25s ease}.homepage .home-featured__grid .card:hover,.homepage .home-featured__grid .card:focus-within{transform:translateY(-3px);box-shadow:0 12px 24px rgba(49,83,98,.12)}@keyframes hero-orbit-turn{to{transform:rotate(360deg)}}@keyframes hero-sprig-sway{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}@keyframes hero-cross-glow{0%,100%{opacity:.55;transform:scale(.94)}50%{opacity:1;transform:scale(1.06)}}@keyframes ornament-shimmer{0%,100%{opacity:.65}50%{opacity:1}}html[data-ci-theme=night] .homepage .hero-orbit{fill:#fff0d6}.homepage:has(#decor-motion-toggle:checked) :is(.hero-orbit,.hero-botanical__sprig,.hero-botanical__cross,.hero__tilt,.float,.home-ornament span,.home-featured__head::after){animation:none!important}.homepage:has(#decor-motion-toggle:checked) .home-featured__grid .card{transition:none;transform:none}@media(prefers-reduced-motion:reduce){.homepage :is(.hero-orbit,.hero-botanical__sprig,.hero-botanical__cross,.home-ornament span,.home-featured__head::after){animation:none!important}.homepage .home-featured__grid .card{transition:none}.homepage .home-featured__grid .card:hover,.homepage .home-featured__grid .card:focus-within{transform:none}}@media(max-width:560px){.homepage .hero-orbit text{letter-spacing:.1px}.homepage .hero-botanical{inset:-2%;width:104%;height:104%}}"}</style>
      <section className="hero" style={{ position: "relative", isolation: "isolate" }} id="hero" aria-labelledby="h1">
        <div className={showcaseStyles.atmosphere} aria-hidden="true" />
        <HeroContours />
        <div className="container hero__grid" style={{ position: "relative" }}>
          <div className="hero__art">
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
                src="/img/hero.jpg"
                width={640} height={640} fetchPriority="high"
                alt="Улыбающийся юноша с кубком; над ним ладони, держащие сердце" data-art
                loading="eager"
              />
            </div>

            <svg className="hero-orbit" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
              <defs><path id="hero-orbit-path" d="M100,100 m0,-94 a94,94 0 1,1 0,188 a94,94 0 1,1 0,-188" /></defs>
              <text fontSize="5.1"><textPath href="#hero-orbit-path" textLength="588" lengthAdjust="spacing">Вера · Жизнь · Служение · Христос в тебе · Вера · Жизнь · Служение · Христос в тебе · </textPath></text>
            </svg>
            <svg className="hero-botanical" viewBox="0 0 240 240" aria-hidden="true" focusable="false">
              <defs><g id="hero-leaf-sprig" fill="none" stroke="#728c6e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 42 Q21 23 37 5 M15 33 Q2 28 5 17 Q16 19 18 29 M21 25 Q10 15 15 8 Q24 12 25 21 M28 17 Q23 6 29 1 Q35 8 32 13 M17 31 Q29 20 39 25 Q35 35 17 34 M25 22 Q37 12 44 17 Q40 26 25 25" />
              </g></defs>
              <g transform="translate(0 177)"><g className="hero-botanical__sprig"><use href="#hero-leaf-sprig" /></g></g>
              <g transform="translate(202 16) rotate(165 22 22)"><g className="hero-botanical__sprig hero-botanical__sprig--second"><use href="#hero-leaf-sprig" /></g></g>
              <g className="hero-botanical__cross" fill="none" stroke="#b58a50" strokeWidth="1.8" strokeLinecap="round"><path d="M21 27v18 M15 33h12" /></g>
              <g className="hero-botanical__cross hero-botanical__cross--second" fill="none" stroke="#b58a50" strokeWidth="1.6" strokeLinecap="round"><path d="M219 194v15 M214 199h10" /></g>
            </svg>
            <div className="float float--tl"><b>{t.float_tl_title}</b><span>{t.float_tl_sub}</span></div>
            <div className="float float--br"><b>{t.float_br_title}</b><span>{t.float_br_sub}</span></div>
            </div>
          </div>

          <div className="hero__text">
            <span className="tag">Вера · Жизнь · Служение</span>
            <h1 id="h1">Христос<br />в тебе<span className="dot">.</span></h1>
            <p className="hero__sub">Меня зовут Даниил. Здесь я делюсь своей историей, служением, книгами и размышлениями о жизни со Христом.</p>
            <div className="hero__cta">
              <a className="btn btn--lg btn--accent" href={primaryStoryIndex>=0?"#story":"/my-testimonies"}
                >Моя история
                <span className="circ"
                  ><svg aria-hidden="true"><use href="#i-arrow" /></svg></span
              ></a>
              
              <a className="btn btn--lg btn--dark" href="https://t.me/nuovacreatura"
                ><svg className="ico" aria-hidden="true"><use href="#i-chat" /></svg> Заходите в чат
                <span className="circ" style={{ background: "rgba(255, 255, 255, 0.14)" }}
                  ><svg aria-hidden="true"><use href="#i-arrow" /></svg></span
              ></a>
            </div>

            <a className="textlink" href="/?tour=1#site-tour">Познакомиться с сайтом →</a>
            <p style={{margin:"12px 0"}}><a className="textlink" href="/faith">Во что я верю и чему учу →</a></p>
            <ShareSite />
            <div className="home-ornament" aria-hidden="true"><span /></div>

          </div>
        </div>
      </section>
      <HomeChapterNav/>
      <HomeQuickLinks/>
        <section className="container daily-path" aria-labelledby="daily-path-title">
          <style>{".daily-path{padding-block:24px;color:var(--ink)}.daily-path h2{margin-bottom:6px}.daily-path>p{margin:0 0 16px}.daily-path__grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:start}.daily-path__grid details{border:1px solid var(--line);border-radius:18px;background:var(--card);overflow:hidden}.daily-path__grid summary{cursor:pointer;padding:18px;min-height:44px;font-weight:700;line-height:1.55}.daily-path__grid summary:focus-visible,.daily-path__grid a:focus-visible{outline:2px solid var(--accent-ink);outline-offset:-3px}.daily-path__grid details[open] summary{border-bottom:1px solid var(--line)}.daily-path__body{padding:16px;display:grid;gap:12px}.daily-path__body p{margin:0}.daily-path__body a{display:block;padding:8px 0;overflow-wrap:anywhere}.daily-path__grid details[open] .daily-path__body{animation:daily-path-in .22s ease-out}@keyframes daily-path-in{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}@media(max-width:700px){.daily-path__grid{grid-template-columns:1fr}}@media(prefers-reduced-motion:reduce){.daily-path__grid details[open] .daily-path__body{animation:none}}"}</style>
          <h2 id="daily-path-title">Время со Христом<span className="dot">.</span></h2>
          <p>Выбери посильный шаг на сегодня — без обязательств и без гонки за достижениями.</p>
          <div className="daily-path__grid">
            <details><summary>2 минуты · остановиться</summary><div className="daily-path__body"><p>Прочитай стих дня и поблагодари Бога за то, что Он рядом.</p><a className="textlink" href="/word">Слово и молитва дня →</a></div></details>
            <details><summary>10 минут · изучить Писание</summary><div className="daily-path__body"><p>Прочитай отрывок в контексте и подумай, что он открывает о Христе.</p><a className="textlink" href="/bible">Открыть Библию →</a><a className="textlink" href="/bible-parallel">Сравнить переводы →</a><a className="textlink" href="/verse-memory">Запомнить стих →</a></div></details>
            <details><summary>15 минут · применить</summary><div className="daily-path__body"><p>Выбери практический шаг, запиши размышление или поделись вопросом с общиной.</p><a className="textlink" href="/journal">Личный дневник →</a><a className="textlink" href="/activities">Библейские задания →</a><a className="textlink" href="https://t.me/nuovacreatura" target="_blank" rel="noopener noreferrer">Общение в чате ↗</a></div></details>
          </div>
        </section>
      <details className="home-extra" id="home-directory">
        <summary>Все разделы и возможности</summary>
      <div className="container"><p><a className="textlink" href="/saved">Мой путь · личные подборки →</a> · <a className="textlink" href="/guide">Помощник по материалам →</a></p></div>
      <div className="container"><PersonalShelf compact/></div>
      <VisitorRoutes />
      <HomeNavigation />
      <VisualGuide/>
      <style>{".home-featured{padding:36px 0 24px}.home-featured__head{margin-bottom:20px}.home-featured__head h2{margin:0 0 6px}.home-featured__head p{margin:0;color:var(--ink)}.home-featured__grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.home-featured__grid .card{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:20px;border:1px solid #b9cddd;border-radius:20px;background:#e8f2fb;box-shadow:none}.home-featured__grid .card:nth-child(3n+2){background:#e5f2e9;border-color:#b4d2bf}.home-featured__grid .card:nth-child(3n){background:#f0eafa;border-color:#d0bee6}.home-featured__grid .card h3,.home-featured__grid .card p{margin:0;overflow-wrap:anywhere;color:#202b31}.home-featured__grid .card p{flex:1}.home-featured__grid .card__link{display:inline-flex;align-items:center;gap:6px;width:auto;height:auto;min-height:36px;padding:6px 12px;border-radius:20px;color:#fff;background:#263f54}.home-featured__more{margin-top:16px}.home-featured__more summary{cursor:pointer;font-weight:700;padding:10px 0}.home-featured__more[open] summary{margin-bottom:8px}[data-theme=dark] .home-featured__grid .card,.dark .home-featured__grid .card{background:#263747;border-color:#43596c}[data-theme=dark] .home-featured__grid .card h3,[data-theme=dark] .home-featured__grid .card p,.dark .home-featured__grid .card h3,.dark .home-featured__grid .card p{color:#f3f5f7}@media(max-width:900px){.home-featured__grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){.home-featured{padding:24px 0 16px}.home-featured__grid{grid-template-columns:1fr;gap:12px}.home-featured__grid .card{padding:16px}}"}</style>
      {cards.length > 0 && (
        <section className="home-featured" id="project-sections" aria-labelledby="home-featured-title">
          <div className="container">
            <div className="home-featured__head"><h2 id="home-featured-title">Разделы и материалы<span className="dot">.</span></h2><p>Нажми на карточку, чтобы узнать, что внутри, или сразу открой раздел.</p></div>
            <div className="home-featured__grid">{cards.slice(0, 6).map((c, i) => (<SectionFlipCard key={c.link + "-" + i} title={c.title} text={c.text} href={c.link} tone={i}>
              <CardArt kind={c.art} img={c.artImg?.url} />
            </SectionFlipCard>))}</div>
            {cards.length > 6 && <details className="home-featured__more"><summary>Ещё разделы и материалы</summary><div className="home-featured__grid">{cards.slice(6).map((c, i) => (<SectionFlipCard key={c.link + "-" + i} title={c.title} text={c.text} href={c.link} tone={i}>
              <CardArt kind={c.art} img={c.artImg?.url} />
            </SectionFlipCard>))}</div></details>}
          </div>
        </section>
      )}
      </details>
      <details className="home-extra" id="home-ministry">
        <summary>Обо мне, служение и книги</summary>
      {greeting && <GreetingPlayer url={greeting.url} title={greeting.title} caption={greeting.caption} peaks={greeting.peaks} />}
      {slot("hero")}

      


      
      {about && (
        <section className="about" id="about" aria-label="Обо мне">
          <div className="container">
            <div className="sec-head reveal"><h2>Обо мне<span className="dot">.</span></h2></div>
            <HomeTextPreview text={about} href="/about" label="Читать обо мне подробнее" />
            <ProfileLinks/>
          </div>
        </section>
      )}
      {primaryStoryIndex >= 0 && <StorySection story={stories[primaryStoryIndex]} index={primaryStoryIndex} primary />}
      <FlowDivider tone="blue"/>
      {slot("about")}
      <section className="about" aria-label="Хронология моего пути">
        <div className="container"><MinistryTimeline /></div>
      </section>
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
              <HomeTextPreview text={t.ministry_text} href="/ministry" label="Подробнее о служении" alwaysLink linkClass="btn btn--dark" />
              <a className="textlink" href="/ministry-hub">Портфолио и библиотека служения →</a>
            </div>
          </div>
        </div>
      </section>
      <div className="container"><ChurchDirections ministryText={t.ministry_text} /></div>
      <MinistryShowcase photos={photos} />
      {slot("ministry")}
      <FlowDivider tone="green"/>
      <BooksShowcase books={books} />
      <div className="container"><p><a className="textlink" href="/ministry-hub#spotlight">Выбрать статью, книгу или проповедь в витрине материалов →</a></p></div>
      {slot("blog")}
      </details>
      <details className="home-extra" id="home-community">
        <summary>Общение, молитва и свидетельства</summary>
      <QaSection />
      <Testimonies testimonies={testimonies} />
      <section className="about" id="daniels-testimonies" aria-labelledby="daniels-testimonies-title"><div className="container"><div className="story__card story__card--sage" style={{padding:24}}><h2 id="daniels-testimonies-title">Мои свидетельства<span className="dot">.</span></h2><p>Истории о том, как Господь вёл меня и исцелял моё сердце.</p><a className="btn btn--dark" href="/my-testimonies">Перейти подробнее →</a></div></div></section>
      {slot("questions")}
      <FeaturedAudio />
      <section id="connect-details" className="about" aria-labelledby="connect-title" style={{scrollMarginTop:100}}>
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
              <a className="btn btn--dark" style={{marginTop:"auto",alignSelf:"flex-start"}} href="/invite">Как пригласить на служение →</a>
            </article>
            <article className="story__card story__card--sage" style={{padding:24,display:"flex",flexDirection:"column",gap:12}}>
              <h3>Не пропускай новые материалы</h3>
              <p>Следи за публикациями, видео и новостями служения в социальных сетях. Подпишись там, где тебе удобнее.</p>
              <div className="chips" style={{marginTop:"auto",display:"flex",flexWrap:"wrap",gap:8}}><a className="btn btn--dark" href="https://t.me/cuoredidio">Telegram</a><a className="btn btn--dark" href="https://www.instagram.com/daniil.bielikov56">Instagram</a><a className="btn btn--dark" href="https://www.tiktok.com/@godsgracewithme">TikTok</a></div>
              <a className="textlink" href="https://t.me/nuovacreatura" target="_blank" rel="noopener noreferrer">Войти в чат ↗</a>
            </article>
            <article className="story__card" style={{padding:24,display:"flex",flexDirection:"column",gap:12}}>
              <img src="/img/logo-heart.png" width={64} height={64} alt="" style={{borderRadius:18}} />
              <h3>Христос в тебе на телефоне</h3>
              <p>Библия, планы чтения и избранные стихи рядом с тобой. Уже можно добавить сайт на главный экран. Отдельное мобильное приложение ещё готовится.</p>
              <a className="btn btn--dark" style={{marginTop:"auto",alignSelf:"flex-start"}} href="/install">Установить сайт как приложение →</a>
            </article>
          </div>
          <p><a className="textlink" href="/contact">Пошаговая форма связи →</a></p>
          <div style={{marginTop:24}}><h3>Материалы служения</h3><div className="chips" style={{marginTop:12,display:"flex",flexWrap:"wrap",gap:8}}><a className="btn btn--dark" href="/media?type=video">Смотреть видео</a><a className="btn btn--dark" href="/media?type=audio">Слушать аудио</a><a className="btn btn--dark" href="/audio-journey">Аудиоистория служения</a><a className="btn btn--dark" href="/media">Медиатека</a><a className="btn btn--dark" href="/books">Читать книги</a><a className="btn btn--dark" href="/blog">Размышления и статьи</a></div></div>
        </div>
      </section>


      {slot("cards")}

      
      <section className="chat" id="community-chat" aria-label="Чаты">
        <div className="container">
          <a className="chatbar reveal" href="https://t.me/nuovacreatura">
            <svg className="chatbar__ico" aria-hidden="true"><use href="#i-chat" /></svg>
            <span className="chatbar__t"><b>{t.chat_title}</b><span>{t.chat_text}</span></span>
            <span className="go" aria-hidden="true"><svg><use href="#i-arrow" /></svg></span>
          </a>
        </div>
      </section>
      </details>
      <details className="home-extra" id="home-library">
        <summary>Исследовать материалы и продолжить чтение</summary>
      <FlowDivider tone="violet"/>
      <section className={discoveryStyles.home} aria-labelledby="discovery-title">
        <p className={discoveryStyles.eyebrow}>Библиотека служения</p>
        <h2 id="discovery-title">Исследуйте материалы</h2>
        <p>Находите проповеди, книги и статьи по интересующей теме.</p>
        <DiscoveryNav/><ReadingHistory compact/>
      </section>
      </details>
      <details className="home-extra" id="home-support">
        <summary>Поддержать служение</summary>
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
      {slot("end")}
      </details>
      <div className="container"><div className="home-ornament home-ornament--end" aria-hidden="true"><span /></div></div>

    </main>

      <Footer />
      <MainScript />
    </>
  )
}
