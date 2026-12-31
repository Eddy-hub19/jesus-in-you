"use client"
import {useState} from "react"
import styles from "./HomeQuickLinks.module.css"

const cards=[
 {title:"Мой путь с Богом",text:"От детства до сегодняшнего дня",href:"/about",pose:"hello",tone:"peach"},
 {title:"Мои свидетельства",text:"Истории Божьей помощи",href:"/my-testimonies",pose:"quiet",tone:"violet"},
 {title:"Обо мне и служение",text:"Знакомство, церковь и служение",href:"/ministry",pose:"guide",tone:"blue"},
 {title:"Блог",text:"Все статьи и публикации из Telegram",href:"/blog",pose:"think",tone:"sage"},
 {title:"Мои книги",text:"Чтение и книжная полка",href:"/books",pose:"read",tone:"sage"},
 {title:"Медиатека",text:"Проповеди, видео, фото и аудио",href:"/media",pose:"celebrate",tone:"peach"},
]
function Portrait({pose}:{pose:string}){return <img className="personal-pose" src={"/img/daniil-original-"+pose+".webp"} alt="" width={144} height={144} loading="lazy" decoding="async"/>}
export default function HomeQuickLinks({dreamsHref,revelationsHref}:{dreamsHref:string;revelationsHref:string}){
 const slides=[
  {title:"Откровения от Духа",text:"Мои размышления о Писании и жизни со Христом.",href:revelationsHref,pose:"read",tone:"sage"},
  {title:"Мои сны и пророчества",text:"Личные истории и сны, которые я воспринимаю как Божье ободрение.",href:dreamsHref,pose:"quiet",tone:"violet"},
  {title:"Мои свидетельства",text:"Истории о Божьей любви и заботе.",href:"/my-testimonies",pose:"guide",tone:"peach"}
 ]
 const [active,setActive]=useState(0),slide=slides[active]
 return <div className="personal-home-content container">
  <section id="home-featured" aria-labelledby="featured-title" className="personal-featured">
   <div className="personal-section-head"><h2 id="featured-title">Из моей жизни с Богом<span className="dot">.</span></h2><div className="personal-carousel-controls"><button type="button" aria-label="Предыдущая история" onClick={()=>setActive(n=>(n+slides.length-1)%slides.length)}>←</button><button type="button" aria-label="Следующая история" onClick={()=>setActive(n=>(n+1)%slides.length)}>→</button></div></div>
   <div className="personal-slide" data-tone={slide.tone} aria-live="polite">
    <Portrait key={slide.pose} pose={slide.pose}/><div><h3>{slide.title}</h3><p>{slide.text}</p><a className="textlink" href={slide.href}>Читать →</a></div>
   </div>
   <div className="personal-carousel-dots" aria-label="Выбрать историю">{slides.map((item,i)=><button type="button" key={item.title} aria-label={item.title} aria-pressed={i===active} onClick={()=>setActive(i)}/>)}</div>
  </section>
  <section id="home-start" className={styles.section} aria-labelledby="home-start-title"><h2 id="home-start-title">Знакомимся ближе<span className="dot">.</span></h2><div className="personal-card-grid">{cards.map(card=><a id={card.href==="/blog"?"blog":undefined} className="personal-card" data-tone={card.tone} href={card.href} key={card.href}><Portrait pose={card.pose}/><div><strong>{card.title}</strong><small>{card.text}</small></div><span aria-hidden="true">→</span></a>)}</div></section>
  <section id="connect-ministry" className="personal-contact"><h2>Будем на связи<span className="dot">.</span></h2><div><a className="textlink" href="/contact">Написать мне →</a><a className="textlink" href="/invite">Пригласить на служение →</a><a className="textlink" href="/contact#tech-support">Сообщить об ошибке →</a><a className="textlink" href="https://t.me/nuovacreatura">Telegram-сообщество ↗</a></div></section>
 </div>
}
