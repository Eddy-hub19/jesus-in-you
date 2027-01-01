"use client"
import {useState,useRef,useEffect,type ReactNode} from "react"
import {navigationGroups} from "@/lib/site-navigation"
import s from "./HomeQuickLinks.module.css"
import ShareSite from "@/components/ShareSite"

type Destination={title:string;href:string;text?:string}
function Portrait({pose}:{pose:string}){return <img className="personal-pose" src={"/img/daniil-original-"+pose+".webp"} alt="" width={144} height={144} loading="lazy" decoding="async"/>}
const poses=["hello","read","celebrate","guide","quiet","think"]
// Same editorial shapes and palette as v335; destinations stay on the public allowlist.
const groupLayouts=["feature","portrait","compact","strip","strip","strip"] as const
const groupTones=["peach","blue","violet","sage","peach","violet"] as const
function TileSummary({title,description,pose,tone,layout}:{title:string;description:string;pose:string;tone:string;layout:string}){
 return <summary className={s.tile} data-tone={tone} data-layout={layout}>
  <span className={s.art}><Portrait pose={pose}/></span>
  <span className={s.copy}><strong>{title}</strong><small>{description}</small></span>
  <span className={s.arrow+" compact-chevron"} aria-hidden="true">⌄</span>
 </summary>
}
export default function HomeQuickLinks({dreamsHref,revelationsHref,materials,daily,support}:{dreamsHref:string;revelationsHref:string;materials:Destination[];daily:ReactNode;support?:{title:string;text:string;details:string}}){
 const slides=[
  {title:"Откровения от Духа",text:"Мои размышления о Писании и жизни со Христом.",href:revelationsHref,pose:"read",tone:"sage"},
  {title:"Мои сны и пророчества",text:"Личные истории и сны, которыми я делюсь.",href:dreamsHref,pose:"quiet",tone:"violet"},
  {title:"Мои свидетельства",text:"Истории о Божьей любви и заботе.",href:"/my-testimonies",pose:"guide",tone:"peach"},
  {title:"Мой путь с Богом",text:"Детство, встреча с Иисусом и мой личный опыт.",href:"/about",pose:"hello",tone:"peach"},
  {title:"Блог",text:"Мои статьи и публикации из Telegram.",href:"/blog",pose:"think",tone:"sage"},
  {title:"Мои книги",text:"Чтение и книжная полка.",href:"/books",pose:"read",tone:"blue"},
  {title:"Медиатека",text:"Проповеди, видео, фото и аудио.",href:"/media",pose:"celebrate",tone:"violet"},
 ]
 const [active,setActive]=useState(0),slide=slides[active]
 const touch=useRef<{x:number;y:number}|null>(null)
 useEffect(()=>{
  const reveal=()=>{
   const hash=location.hash.slice(1)
   const legacy:Record<string,string>={ministry:"home-group-about",about:"home-group-about",story:"home-group-about","home-start":"home-group-about","home-books":"home-group-materials",blog:"home-group-materials","life-gallery":"home-group-media",testimonies:"home-group-community","share-testimony":"home-group-community","bible-tools":"home-group-additional","home-ministry":"home-group-about","home-community":"home-group-community","home-library":"home-group-materials","home-support":"support"}
   const target=document.getElementById(legacy[hash]??hash)
   if(target instanceof HTMLDetailsElement){target.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:"start",behavior:"instant"}))}
  }
  reveal();window.addEventListener("hashchange",reveal);return()=>window.removeEventListener("hashchange",reveal)
 },[])
 const step=(direction:number)=>setActive(n=>(n+direction+slides.length)%slides.length)
 const listed=new Set(navigationGroups.flatMap(g=>g.links.map(l=>l.href as string)))
 const extras=materials.filter((m,i)=>m.href!=="/b/zhizn-s-bogom"&&!listed.has(m.href)&&materials.findIndex(x=>x.href===m.href)===i)
 const groups=[...navigationGroups.map(g=>({...g,links:[...g.links.map(l=>({...l,text:undefined as string|undefined})),...(g.id==="community"?[{title:"Поделиться свидетельством",href:"/community-testimonies#share-testimony",text:undefined}]:[])]})),{id:"additional",title:"Другие истории и материалы",description:"Все авторские темы и публикации",tone:"plum",links:extras}]
 return <div className={"personal-home-content container compact-home "+s.home335}>
  <nav className="compact-shortcuts" aria-label="Разделы главной страницы">
   {daily}<a href="#home-featured">Истории</a><a href="#home-directory">Все разделы</a><a href="/search">Поиск ↗</a>
  </nav>
  <section id="home-featured" aria-labelledby="featured-title" className="personal-featured">
   <div className="personal-section-head"><h2 id="featured-title">Мои истории<span className="dot">.</span></h2><div className="personal-carousel-controls"><button type="button" aria-label="Предыдущая история" onClick={()=>step(-1)}>←</button><button type="button" aria-label="Следующая история" onClick={()=>step(1)}>→</button></div></div>
   <div className={"personal-slide "+s.tile+" "+s.carousel335} data-layout="feature" data-tone={slide.tone} aria-live="polite" onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchEnd={e=>{const start=touch.current;touch.current=null;if(!start)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1)}} onTouchCancel={()=>{touch.current=null}}>
    <span className={s.art}><Portrait key={slide.pose} pose={slide.pose}/></span><div className={s.copy}><h3>{slide.title}</h3><p>{slide.text}</p><a className="textlink" href={slide.href}>Открыть →</a></div>
   </div>
   <div className="personal-carousel-dots" aria-label="Выбрать историю">{slides.map((item,i)=><button type="button" key={item.title} aria-label={item.title} aria-pressed={i===active} onClick={()=>setActive(i)}/>)}</div>
  </section>
  <section id="home-directory" className="restored-directory" aria-labelledby="directory-title">
   <div className="personal-section-head"><h2 id="directory-title">Разделы сайта<span className="dot">.</span></h2><a className="textlink" href="/search">Поиск ↗</a></div>
   <div id="project-sections" className={"compact-directory "+s.directory335}>{groups.filter(g=>g.links.length).map((group,i)=><details name="home-directory-group" key={group.id} id={"home-group-"+group.id} data-tone={group.tone} data-layout={groupLayouts[i]??"strip"} className={"compact-group "+s.group335}>
    <TileSummary title={group.title} description={group.description} pose={poses[i%poses.length]} tone={groupTones[i]??"sage"} layout={groupLayouts[i]??"strip"}/>
    <ul>{group.links.map(link=><li key={link.href}><a href={link.href}><span>{link.title}{link.text&&<small>{link.text}</small>}</span><span aria-hidden="true">→</span></a></li>)}</ul>
   </details>)}
   {support&&<details name="home-directory-group" className={"compact-group "+s.group335} id="support" data-tone="gold" data-layout="strip"><TileSummary title={support.title} description="Как поддержать служение" pose="quiet" tone="peach" layout="strip"/><div className="compact-support"><p>{support.text}</p><ul>{support.details.split("\n").filter(l=>l.trim()).map((l,i)=><li key={i}>{l}</li>)}</ul><img src="/img/paypal-qr.jpg" alt="QR-код PayPal для поддержки служения" width={160} height={160} loading="lazy" decoding="async"/></div></details>}
   </div>
  </section>
  <section id="connect-ministry" className={"compact-contact "+s.contact335}><img src="/img/daniil-original-hello.webp" width={84} height={84} alt="" loading="lazy" decoding="async"/><div><h2>Будем на связи<span className="dot">.</span></h2><div><a className="textlink" href="/contact">Написать мне →</a><a className="textlink" href="https://t.me/nuovacreatura">Telegram ↗</a><a className="textlink" href="/contact#tech-support">Сообщить об ошибке →</a><span className="compact-mobile-share"><ShareSite/></span></div></div></section>
 </div>
}
