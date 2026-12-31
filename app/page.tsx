import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import HomeQuickLinks from "./HomeQuickLinks"
import { getCards } from "@/lib/cards"
import { getSections } from "@/lib/sections"
import { getStories } from "@/lib/stories"

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { type: "website", locale: "ru_RU", siteName: "Христос в тебе", url: "/" } }
export const revalidate = 60

export default async function Home() {
  const [cards, sections, stories] = await Promise.all([getCards(),getSections(),getStories()])
  const dream = cards.find(c=>/сны|сновидения|пророчества/i.test(c.title)&&c.content?.length&&c.slug)
  const dreamSection=sections.findIndex(c=>/сны|сновидения|пророчества/i.test(c.title))
  const dreamStory=stories.findIndex(c=>/сны|сновидения|пророчества/i.test(c.title))
  const dreamsHref=dream?"/b/"+dream.slug:dreamSection>=0?"/read/section/"+dreamSection:dreamStory>=0?"/read/story/"+dreamStory:"/my-testimonies#prizvanie"
  const revelation=cards.find(c=>c.slug==="otkroveniya"&&c.content?.length)
  const revelationsHref=revelation?"/b/otkroveniya":"/blog?view=feed&kind=revelation"
  return <><Sprite/><Header/><main className="homepage personal-home">
    <section className="hero" id="hero" aria-labelledby="h1">
      <div className="container hero__grid">
        <div className="hero__art"><div className="halo" aria-hidden="true"/><div className="disc"><img src="/img/hero.jpg" width={640} height={640} fetchPriority="high" alt="Оригинальная иллюстрация: Даниил под руками Иисуса" loading="eager"/></div></div>
        <div className="hero__text">
          <h1 id="h1">Христос<br/>в тебе<span className="dot">.</span></h1>
          <p className="hero__sub">Меня зовут Даниил. Здесь я делюсь своим путём с Богом, свидетельствами, служением и размышлениями о жизни со Христом.</p>
          <div className="hero__cta"><a className="btn btn--lg btn--accent" href="/about">Мой путь с Богом <span className="circ">→</span></a><a className="btn btn--lg btn--dark" href="/my-testimonies">Свидетельства <span className="circ">→</span></a></div>
          <a className="textlink" href="/faith">Во что я верю и чему учу →</a>
        </div>
      </div>
    </section>
    <HomeQuickLinks dreamsHref={dreamsHref} revelationsHref={revelationsHref}/>
  </main><Footer/><MainScript/></>
}
