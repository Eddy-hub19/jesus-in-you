import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import HomeQuickLinks from "./HomeQuickLinks"
import {sitePages} from "@/lib/site-search.mjs"
import HomeDailyWord from "@/components/HomeDailyWord"
import {getDailyWord,todayInItaly} from "@/lib/daily-word"
import HeroContours from "@/components/HeroContours"
import ShareSite from "@/components/ShareSite"
import {isPublicHref} from "@/lib/public-scope.mjs"
import { getCards } from "@/lib/cards"
import { getSections } from "@/lib/sections"
import { getStories } from "@/lib/stories"
import {getTexts,FIELDS} from "@/lib/texts"

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { type: "website", locale: "ru_RU", siteName: "Христос в тебе", url: "/" } }
export const revalidate = 60

export default async function Home() {
  const [cards, sections, stories,t] = await Promise.all([getCards(),getSections(),getStories(),getTexts()])
  const dream = cards.find(c=>/сны|сновидения|пророчества/i.test(c.title)&&c.content?.length&&c.slug)
  const dreamSection=sections.findIndex(c=>/сны|сновидения|пророчества/i.test(c.title))
  const dreamStory=stories.findIndex(c=>/сны|сновидения|пророчества/i.test(c.title))
  const dreamsHref=dream?"/b/"+dream.slug:dreamSection>=0?"/read/section/"+dreamSection:dreamStory>=0?"/read/story/"+dreamStory:"/my-testimonies#prizvanie"
  const revelation=cards.find(c=>c.slug==="otkroveniya"&&c.content?.length)
  const revelationsHref=revelation?"/b/otkroveniya":"/blog?view=feed&kind=revelation"
  const unavailable=/школ[аыуе]|академи|урок[аиов]|игровой мир|личное пространство|изучение божьего слова/i
  const materials=[
    ...cards.filter(c=>!c.link.startsWith("#")&&isPublicHref(c.link)&&!unavailable.test(c.title)).map(c=>({title:c.title,href:c.link,text:c.text})),
    ...sitePages.filter(p=>isPublicHref(p.href)&&!unavailable.test(p.title)).map(p=>({title:p.title,href:p.href,text:p.description})),
    ...stories.flatMap((s,i)=>!unavailable.test(s.title)?[{title:s.title,href:"/read/story/"+i}]:[]),
    ...sections.flatMap((s,i)=>!unavailable.test(s.title)?[{title:s.title,href:"/read/section/"+i}]:[])
  ]
  return <><Sprite/><Header/><main className="homepage personal-home">
    <section className="hero restored-hero" id="hero" aria-labelledby="h1">
      <div className="restored-atmosphere" aria-hidden="true"/><HeroContours/>
      <div className="container hero__grid">
        <div className="hero__art"><div className="hero__tilt"><div className="halo" aria-hidden="true"/><div className="disc"><img src="/img/hero.jpg" width={640} height={640} fetchPriority="high" alt="Оригинальная иллюстрация: Даниил под руками Иисуса" loading="eager"/></div>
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

          <div className="float float--tl"><b>Жить из любви</b><span>а не ради одобрения</span></div>
          <div className="float float--br"><b>Вера · Жизнь · Служение</b><span>Шаг за шагом со Христом</span></div></div></div>
        <div className="hero__text">
          <h1 id="h1">Христос<br/>в тебе<span className="dot">.</span></h1>
          <p className="hero__sub">Меня зовут Даниил. Здесь я делюсь своим путём с Богом, свидетельствами, служением и размышлениями о жизни со Христом.</p>
          <div className="hero__cta"><a className="btn btn--lg btn--accent" href="/about">Мой путь с Богом <span className="circ">→</span></a><a className="btn btn--lg btn--dark" href="https://t.me/nuovacreatura"><svg className="ico" aria-hidden="true"><use href="#i-chat"/></svg> Заходите в чат <span className="circ">→</span></a></div>
          <a className="textlink" href="#home-directory">Все разделы сайта →</a><a className="textlink" href="/faith">Во что я верю и чему учу →</a><ShareSite/>
        </div>
      </div>
    </section>
    <HomeQuickLinks dreamsHref={dreamsHref} revelationsHref={revelationsHref} materials={materials} daily={<HomeDailyWord initial={getDailyWord(todayInItaly())}/>} support={t.support_details!==FIELDS.find(f=>f.key==="support_details")?.def?{title:t.support_title,text:t.support_text,details:t.support_details}:undefined}/>
  </main><Footer/><MainScript/></>
}
