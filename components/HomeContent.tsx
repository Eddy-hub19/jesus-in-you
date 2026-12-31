import type {Card} from "@/lib/cards"
import {getMinistryPhotos} from "@/lib/cards"
import {getTexts} from "@/lib/texts"
import {getBooks} from "@/lib/books"
import {getGreeting} from "@/lib/greeting"
import {getPublishedTestimonies,TESTIMONY_PREFIX,authorOf} from "@/lib/questions"
import type {Story,Section} from "@/lib/story-types"
import {isPublicHref} from "@/lib/public-scope.mjs"
import HomeTextPreview from "./HomeTextPreview"
import StorySection from "./StorySection"
import CardArt from "./CardArt"
import SectionFlipCard from "./SectionFlipCard"
import BooksShowcase from "./BooksShowcase"
import HomeBlog from "./HomeBlog"
import ChurchDirections from "./ChurchDirections"
import MinistryShowcase from "./MinistryShowcase"
import MinistryTimeline from "./MinistryTimeline"
import GreetingPlayer from "./GreetingPlayer"
import QaSection from "./QaSection"
import Testimonies from "./Testimonies"
import FeaturedAudio from "./FeaturedAudio"
import ProfileLinks from "./ProfileLinks"
import {sitePages} from "@/lib/site-search.mjs"

const archived=/школ[аыуе]|академи|урок[аиов]|игровой мир|личное пространство|изучение божьего слова|начать обучение/i
export const isHomeMaterial=(title:string,body="")=>!archived.test(title)&&!/начать обучение|\/\s*(academy|discipleship|faith-foundations|school|account|activities)\b/i.test(body)
const sectionHref=(href:string)=>href==="#lessons"?"/faith":href
export default async function HomeContent({cards,stories,sections}:{cards:Card[];stories:Story[];sections:Section[]}){
 const [t,books,photos,greeting,published]=await Promise.all([getTexts(),getBooks(),getMinistryPhotos(),getGreeting(),getPublishedTestimonies()])
 const publicCards=cards.filter(c=>isHomeMaterial(c.title,c.link)&&isPublicHref(c.link)).map(c=>({...c,link:sectionHref(c.link)}))
 const featuredStories=stories.flatMap((story,index)=>isHomeMaterial(story.title,story.body)?[{story,index}]:[])
 const featuredSections=sections.flatMap((section,index)=>isHomeMaterial(section.title,section.body)?[{section,index}]:[])
 const primary=featuredStories.find(x=>/как я встретил иисуса/i.test(x.story.title))??featuredStories[0]
 const archiveLinks=new Set(publicCards.map(c=>c.link))
 const extraLinks=sitePages.filter(p=>["/christ-types","/church-history","/sermon-outlines","/topics","/faith","/sermons","/worship","/word","/questions","/gallery","/audio-journey","/community-testimonies"].includes(p.href)&&!archiveLinks.has(p.href))
 const testimonies=published.map(q=>({id:q.id,text:q.question.slice(TESTIMONY_PREFIX.length),name:authorOf(q),note:q.answer}))
 return <div className="home-editorial-flow">
  {greeting&&<GreetingPlayer url={greeting.url} title={greeting.title} caption={greeting.caption} peaks={greeting.peaks}/>}
  <section className="container" id="project-sections" aria-labelledby="project-sections-title">
   <div className="sec-head"><div><h2 id="project-sections-title">Разделы и материалы<span className="dot">.</span></h2><p>Открой карточку, чтобы познакомиться с темой.</p></div><a className="textlink" href="/search">Найти материал →</a></div>
   <div className="home-topic-grid">
    {publicCards.map((c,i)=><SectionFlipCard key={c.link+"-"+i} title={c.title} text={c.text} href={c.link} tone={i}><CardArt kind={c.art} img={c.artImg?.url}/></SectionFlipCard>)}
    {extraLinks.map((c,i)=><SectionFlipCard key={c.href} title={c.title} text={c.description} href={c.href} tone={i+publicCards.length}><img src={"/img/daniil-original-"+(["read","think","guide","quiet","celebrate"][i%5])+".webp"} alt="" width={100} height={100} loading="lazy" decoding="async"/></SectionFlipCard>)}
   </div>
  </section>
  <section id="about" className="about" aria-labelledby="home-about-title"><div className="container"><div className="story__card home-about-card"><img src="/img/daniil-original-hello.webp" alt="" width={180} height={180} loading="lazy"/><div><h2 id="home-about-title">Обо мне и мой путь<span className="dot">.</span></h2><HomeTextPreview text={t.about} href="/ministry" label="Обо мне и служение" alwaysLink/><a className="textlink" href="/about">Моя история с Богом →</a><ProfileLinks/></div></div></div></section>
  {primary&&<StorySection story={primary.story} index={primary.index} primary/>}
  <section className="container" aria-label="Хронология моего пути"><MinistryTimeline/></section>
  <section className="ministry" id="ministry" aria-labelledby="ministry-title"><div className="container"><div className="ministry__card">
    {photos?.length?<div className="ministry__gal"><div className="ministry__gallery">{photos.slice(0,6).map(p=><div key={p.path} className="mtile" style={{gridColumn:"span "+p.c,gridRow:"span "+p.r}}><img src={p.url} alt="Фотография служения" loading="lazy"/></div>)}</div></div>:photos===null?<img className="ministry__img" src="/img/ministry.jpg" alt="Иллюстрация беседы о вере" loading="lazy"/>:null}
    <div className="ministry__body"><h2 id="ministry-title">{t.ministry_title}</h2><HomeTextPreview text={t.ministry_text} href="/ministry" label="Подробнее о служении" alwaysLink linkClass="btn btn--dark"/><a className="textlink" href="/ministry-hub">Портфолио служения →</a></div>
   </div></div></section>
  <div className="container"><ChurchDirections ministryText={t.ministry_text}/></div>
  <MinistryShowcase photos={photos}/>
  <BooksShowcase books={books}/>
  <section className="container" id="home-articles" aria-labelledby="home-articles-title"><div className="sec-head"><h2 id="home-articles-title">Блог и публикации<span className="dot">.</span></h2><a className="textlink" href="/blog">Все публикации →</a></div><div className="home-reading-callout"><img src="/img/daniil-original-think.webp" width={150} height={150} alt="" loading="lazy"/><div><h3>Размышления, откровения и статьи</h3><p>Здесь собраны и авторские материалы, и публикации из Telegram.</p><a className="btn btn--dark" href="/blog">Читать блог →</a><a className="textlink" href="/sermons">Проповеди →</a></div></div><div style={{marginTop:18}}><HomeBlog/></div></section>
  {featuredStories.filter(x=>x.index!==primary?.index).map(({story,index})=><StorySection key={index} story={story} index={index}/>)}
  {featuredSections.map(({section,index})=><section className="container home-custom-section" id={"section-"+(index+1)} key={index}><article className="story__card"><h2>{section.title}</h2><HomeTextPreview text={section.body} href={"/read/section/"+index} alwaysLink/></article></section>)}
  <QaSection/>
  <Testimonies testimonies={testimonies}/>
  <FeaturedAudio/>
  <section id="community-chat" className="container home-community-panel"><div className="home-reading-callout"><img src="/img/daniil-original-guide.webp" alt="" width={150} height={150} loading="lazy"/><div><h2>Общение и молитва<span className="dot">.</span></h2><p>{t.chat_text}</p><div className="daily-home-links"><a className="btn btn--dark" href="https://t.me/nuovacreatura">Войти в чат ↗</a><a className="textlink" href="/questions#prayers">Молитвенные нужды →</a><a className="textlink" href="/invite">Пригласить на служение →</a><a className="textlink" href="/questions">Задать вопрос →</a></div></div></div></section>
  <section id="support" className="support" aria-labelledby="support-title"><div className="container"><div className="support__card"><div className="support__main"><h2 id="support-title">{t.support_title}</h2><p>{t.support_text}</p><ul className="support__list">{t.support_details.split("\n").filter(l=>l.trim()).map((l,i)=><li key={i}>{l}</li>)}</ul></div><img className="support__qr" src="/img/paypal-qr.jpg" alt="QR-код PayPal для поддержки служения" width="600" height="600" loading="lazy"/></div></div></section>
 </div>
}
