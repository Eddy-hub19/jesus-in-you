"use client"
import {useState,type ReactNode} from "react"
import DaniilMoment from "@/components/DaniilMoment"
import {navigationGroups} from "@/lib/site-navigation"

const cards=[
 {title:"Мой путь с Богом",text:"От детства до сегодняшнего дня",href:"/about",pose:"hello",tone:"peach",layout:"feature"},
 {title:"Мои свидетельства",text:"Истории Божьей помощи",href:"/my-testimonies",pose:"quiet",tone:"violet",layout:"portrait"},
 {title:"Обо мне и служение",text:"Знакомство, церковь и служение",href:"/ministry",pose:"guide",tone:"blue",layout:"compact"},
 {title:"Блог",text:"Все статьи и публикации из Telegram",href:"/blog",pose:"think",tone:"sage",layout:"compact"},
 {title:"Мои книги",text:"Чтение и книжная полка",href:"/books",pose:"read",tone:"peach",layout:"strip"},
 {title:"Медиатека",text:"Проповеди, видео, фото и аудио",href:"/media",pose:"celebrate",tone:"blue",layout:"strip"},
]
type Destination={title:string;href:string}
function Portrait({pose}:{pose:string}){return <img className="personal-pose" src={"/img/daniil-original-"+pose+".webp"} alt="" width={144} height={144} loading="lazy" decoding="async"/>}
export default function HomeQuickLinks({dreamsHref,revelationsHref,materials,daily,content}:{dreamsHref:string;revelationsHref:string;materials:Destination[];daily:ReactNode;content:ReactNode}){
 const slides=[
  {title:"Откровения от Духа",text:"Мои размышления о Писании и жизни со Христом.",href:revelationsHref,pose:"read",tone:"sage"},
  {title:"Мои сны и пророчества",text:"Личные истории и сны, которые я воспринимаю как Божье ободрение.",href:dreamsHref,pose:"quiet",tone:"violet"},
  {title:"Мои свидетельства",text:"Истории о Божьей любви и заботе.",href:"/my-testimonies",pose:"guide",tone:"peach"}
 ]
 const [active,setActive]=useState(0),slide=slides[active]
 const listed=new Set(navigationGroups.flatMap(g=>g.links.map(l=>l.href as string)))
 const extras=materials.filter((m,i)=>!listed.has(m.href)&&materials.findIndex(x=>x.href===m.href)===i)
 return <><div className="personal-home-content container">
  <nav className="restored-chapters" aria-label="Разделы главной страницы">
   <a href="#hero">Главная</a><a href="#home-start">Знакомство</a><a href="#daily-word">Слово дня</a><a href="#home-featured">Истории</a><a href="#project-sections">Материалы</a><a href="#home-directory">Все разделы</a><a href="/search">Поиск ↗</a>
  </nav>
  <DaniilMoment/>
  {daily}
  <section id="home-start" className="restored-start" aria-labelledby="home-start-title">
   <div className="personal-section-head"><h2 id="home-start-title">Знакомимся ближе<span className="dot">.</span></h2><a className="textlink" href="#home-directory">Все разделы ↓</a></div>
   <div className="personal-card-grid restored-card-grid">{cards.map(card=><a id={card.href==="/blog"?"blog":undefined} className="personal-card" data-tone={card.tone} data-layout={card.layout} href={card.href} key={card.href}><Portrait pose={card.pose}/><div><strong>{card.title}</strong><small>{card.text}</small></div><span aria-hidden="true">→</span></a>)}</div>
  </section>
  <section id="home-featured" aria-labelledby="featured-title" className="personal-featured">
   <div className="personal-section-head"><h2 id="featured-title">Из моей жизни с Богом<span className="dot">.</span></h2><div className="personal-carousel-controls"><button type="button" aria-label="Предыдущая история" onClick={()=>setActive(n=>(n+slides.length-1)%slides.length)}>←</button><button type="button" aria-label="Следующая история" onClick={()=>setActive(n=>(n+1)%slides.length)}>→</button></div></div>
   <div className="personal-slide" data-tone={slide.tone} aria-live="polite">
    <Portrait key={slide.pose} pose={slide.pose}/><div><h3>{slide.title}</h3><p>{slide.text}</p><a className="textlink" href={slide.href}>Читать →</a></div>
   </div>
   <div className="personal-carousel-dots" aria-label="Выбрать историю">{slides.map((item,i)=><button type="button" key={item.title} aria-label={item.title} aria-pressed={i===active} onClick={()=>setActive(i)}/>)}</div>
  </section>
 </div>
 {content}
 <div className="personal-home-content container">
  <section id="home-directory" className="restored-directory" aria-labelledby="directory-title">
   <div className="personal-section-head"><h2 id="directory-title">Все разделы сайта<span className="dot">.</span></h2><a className="textlink" href="/search">Поиск ↗</a></div>
   <div className="restored-directory-grid">{navigationGroups.map(group=><section key={group.id} data-tone={group.tone} className="restored-directory-group"><h3>{group.title}</h3><p>{group.description}</p><ul>{group.links.map(link=><li key={link.href}><a href={link.href}>{link.title}<span aria-hidden="true">↗</span></a></li>)}</ul></section>)}</div>
   {extras.length>0&&<details className="restored-directory-extra"><summary>Другие истории и материалы ({extras.length})</summary><ul>{extras.map(link=><li key={link.href}><a href={link.href}>{link.title} →</a></li>)}</ul></details>}
  </section>
  <section id="connect-ministry" className="personal-contact"><h2>Будем на связи<span className="dot">.</span></h2><div><a className="textlink" href="/contact">Написать мне →</a><a className="textlink" href="/invite">Пригласить на служение →</a><a className="textlink" href="/contact#tech-support">Сообщить об ошибке →</a><a className="textlink" href="https://t.me/nuovacreatura">Telegram-сообщество ↗</a></div></section>
 </div></>
}
