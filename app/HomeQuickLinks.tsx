"use client"
import {useEffect,useRef,useState} from "react"
import s from "./HomeQuickLinks.module.css"
















const directions: Tile[] = [
  {title:"Служение",text:"Читай статьи, книги и проповеди",href:"/ministry-hub",image:"/img/daniil-wave-still.webp",animation:"/img/daniil-wave.gif",motion:"greet",tone:"peach"},
  {title:"Моё пространство",text:"Веди дневник и сохраняй любимое",href:"/account",image:"/img/daniil-card-journal.webp",motion:"write",tone:"violet"},
  {title:"Школа единения",text:"Начни обучение в своём темпе",href:"/academy",image:"/img/daniil-role-teacher-still.webp",animation:"/img/daniil-role-teacher.gif",motion:"read",tone:"blue"},
  {title:"Библия",text:"Читай Писание и изучай стихи",href:"/bible",image:"/img/daniil-reading-still.webp",animation:"/img/daniil-reading.gif",motion:"read",tone:"sage"},
]
const cards: Tile[] = [
  {title:"Мои книги",text:"Книжная полка и чтение",href:"/books",image:"/img/daniil-card-books-still.webp",animation:"/img/daniil-card-books.gif",motion:"read",tone:"sage"},
  {title:"Мои свидетельства",text:"Истории моей жизни с Богом",href:"/my-testimonies",image:"/img/daniil-card-testimony.webp",motion:"think",tone:"violet"},
  {title:"О моём служении",text:"Встречи и мой путь",href:"/ministry",image:"/img/daniil-card-ministry-still.webp",animation:"/img/daniil-card-ministry.gif",motion:"greet",tone:"peach"},
  {title:"Во что я верю",text:"Моя вера и основания учения",href:"/faith",image:"/img/daniil-role-prayer-still.webp",animation:"/img/daniil-role-prayer.gif",motion:"think",tone:"blue"},
]
const publications: Tile[] = [
  {title:"Блог",text:"Статьи и все публикации",href:"/blog",image:"/img/daniil-white-2.webp",motion:"write",tone:"sage"},
  {title:"Telegram-блог",text:"Посты из Telegram",href:"/blog?source=telegram",image:1,motion:"greet",tone:"blue"},
  {title:"Слово дня",text:"Ежедневные размышления",href:"/word",image:"/img/daniil-thinking-still.webp",animation:"/img/daniil-thinking.gif",motion:"think",tone:"violet",id:"daily-word"},
  {title:"TikTok",text:"Последние видео и медиатека",href:"/media?type=video&source=tiktok#tiktok",image:"/img/daniil-card-media.webp",motion:"greet",tone:"peach",id:"tiktok"},
  {title:"YouTube",text:"Канал готовится к запуску",image:3,tone:"blue"},
]
type Tile = {title:string;text:string;href?:string;image:number|string;tone:string;id?:string;motion?:"write"|"read"|"greet"|"think";animation?:string}
















// One short entrance per visit; use a still image when reduced motion is requested.
function CardPortrait({source,motion,animation}:{source:string;motion?:Tile["motion"];animation?:string}){
  const ref=useRef<HTMLSpanElement>(null),[playing,setPlaying]=useState(false),[entered,setEntered]=useState(false)
  useEffect(()=>{
    const node=ref.current;if(!node||!motion||typeof IntersectionObserver==="undefined")return
    const reduce=matchMedia("(prefers-reduced-motion: reduce)")
    const allowed=()=>!reduce.matches&&document.documentElement.dataset.motion!=="off"
    let timer:ReturnType<typeof setTimeout>|undefined,alive=true
    let preload:HTMLImageElement|undefined
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return
      observer.disconnect();if(!allowed())return
      setEntered(true);if(animation){preload=new Image();preload.onload=()=>{if(!alive||!allowed())return;setPlaying(true);timer=setTimeout(()=>setPlaying(false),1400)};preload.src=animation}
    },{threshold:.65})
    observer.observe(node)
    function stop(){if(!allowed()){setPlaying(false);setEntered(false);if(timer)clearTimeout(timer)}}
    const settings=new MutationObserver(stop)
    settings.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]})
    reduce.addEventListener("change",stop)
    return()=>{alive=false;observer.disconnect();settings.disconnect();reduce.removeEventListener("change",stop);if(preload)preload.onload=null;if(timer)clearTimeout(timer)}
  },[animation,motion])
  return <span ref={ref} className={s.art} data-card-motion={motion} data-entered={entered?"yes":undefined}><img src={playing&&animation?animation:source} alt="" width={160} height={160} loading="lazy" decoding="async" /></span>
}
















const collectionLayouts = {
  directions:["feature","portrait","compact","strip"],
  profile:["portrait","strip","strip","strip"],
  publications:["strip","strip","feature","compact","compact"],
} as const
















function Tiles({items,collection}:{items:Tile[];collection:keyof typeof collectionLayouts}) {
  return <div className={s.grid} data-collection={collection}>{items.map((card,index)=>{
    if(collection==="directions" && card.href==="/bible") return <a key={card.title} href={card.href} className="home-meadow-link" data-layout="strip" data-tone={card.tone}>
      <img src="/img/daniil-bible-meadow.webp" alt="Даниил с открытой Библией на солнечном лугу" width={1100} height={733} loading="lazy" decoding="async" />
      <span className="home-meadow-copy"><strong>Библия</strong><small>Открой Писание, читай и размышляй вместе с Даниилом.</small><span className="home-meadow-action">Открыть Библию <span aria-hidden="true">→</span></span></span>
    </a>
    const layout=collectionLayouts[collection][index]??"strip"
    const source=typeof card.image==="number"?"/academy/mentor-"+card.image+".webp":card.image
    const contents=<>
      <CardPortrait source={source} motion={card.motion} animation={card.animation}/>
      <span className={s.copy}><strong>{card.title}</strong><small>{card.text}</small></span>
      <span className={s.arrow} aria-hidden="true">{card.href?"→":"Скоро"}</span>
    </>
    return card.href?<a key={card.title} id={card.id} href={card.href} className={s.tile} data-tone={card.tone} data-layout={layout}>{contents}</a>:
      <div key={card.title} className={s.tile} data-tone={card.tone} data-layout={layout}>{contents}</div>
  })}</div>
}
















export default function HomeQuickLinks() {
  return <>
    <style>{`
      .home-meadow-link{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);align-items:center;gap:clamp(16px,3vw,34px);background:linear-gradient(115deg,color-mix(in srgb,#9ebd9c 18%,var(--card)),var(--card));border:1px solid var(--line);border-radius:26px 26px 12px 26px;padding:clamp(10px,2vw,18px);color:var(--ink);text-decoration:none;overflow:hidden;min-width:0}
      .home-meadow-link>img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:20px 20px 9px 20px;transition:transform .35s ease}
      .home-meadow-copy{display:grid;gap:10px;padding:10px 12px;min-width:0;overflow-wrap:anywhere}
      .home-meadow-copy>strong{font-size:clamp(23px,3vw,35px);line-height:1.15;color:var(--ink)}
      .home-meadow-copy>small{font-size:clamp(15px,1.6vw,18px);line-height:1.5;color:var(--ink)}
      .home-meadow-action{font-weight:700;color:var(--accent-ink);padding:10px 0;line-height:1.35}
      .home-meadow-link:is(:hover,:focus-visible){color:var(--ink);border-color:var(--accent-ink);text-decoration:none}.home-meadow-link:focus-visible{outline:2px solid var(--accent-ink);outline-offset:3px}
      @media(hover:hover) and (prefers-reduced-motion:no-preference){html:not([data-motion=off]) .home-meadow-link:hover>img{transform:scale(1.025)}}
      @media(max-width:650px){.home-meadow-link{grid-template-columns:minmax(0,1fr);gap:4px;border-radius:22px 22px 12px 22px}.home-meadow-copy{padding:10px 8px;gap:5px}}
    `}</style>
    <section className={s.section} id="home-start" aria-labelledby="home-start-title">
      <h2 id="home-start-title">Что хочешь сделать?<span className="dot">.</span></h2>
      <Tiles items={directions} collection="directions"/>
      <div className={s.adventure} aria-labelledby="home-adventure-title">
        <CardPortrait source="/img/daniil-explorer-compass-still.webp" motion="think" animation="/img/daniil-explorer-compass.gif" />
        <div className={s.adventureCopy}>
          <h3 id="home-adventure-title">Приключения с Даниилом</h3>
          <p>Открой библейские путешествия, игры и викторины.</p>
          <div className={s.adventureActions}>
            <a href="/activities">Играть и проходить викторины →</a>
            <a href="/activities#daniil-play">К приключениям →</a>
          </div>
        </div>
        <div className={s.adventureStops}>
          <a className={s.adventureStop} data-scene="artist" href="/activities?view=creative">
            <CardPortrait source="/img/daniil-role-artist-still.webp" animation="/img/daniil-role-artist.gif" motion="write" />
            <span className={s.stopCopy}><strong>Мастерская</strong><small>Создай открытку</small></span><span className={s.stopArrow} aria-hidden="true">→</span>
          </a>
          <a className={s.adventureStop} data-scene="garden" href="/activities?view=garden">
            <CardPortrait source="/img/daniil-role-garden-still.webp" animation="/img/daniil-role-garden.gif" motion="greet" />
            <span className={s.stopCopy}><strong>Сад добра</strong><small>Расти вместе с Даниилом</small></span><span className={s.stopArrow} aria-hidden="true">→</span>
          </a>
        </div>
      </div>
      <div className={s.shortcuts}><a href="/guide">Я здесь впервые →</a></div>
      <h3 className={s.subheading}>Знакомимся ближе</h3>
      <Tiles items={cards} collection="profile"/>
    </section>
    <section className={s.section} id="blog" aria-labelledby="blog-title">
      <h2 id="blog-title">Публикации и медиа<span className="dot">.</span></h2>
      <Tiles items={publications} collection="publications"/>
      <div className={s.shortcuts}><a href="/blog?view=feed">Общая лента →</a><a href="/media">Вся медиатека →</a><a href="/feeds">Подписки RSS →</a></div>
    </section>
    <section className={s.section} id="connect-ministry" aria-labelledby="home-contact-title">
      <div className={s.contact}>
        <img src="/img/daniil-white-0.webp" alt="" width={112} height={112} loading="lazy" />
        <div><h2 id="home-contact-title">Напиши мне<span className="dot">.</span></h2>
          <a className={s.email} href="mailto:hristosvtebe2003@gmail.com">hristosvtebe2003@gmail.com</a>
          <div className={s.shortcuts}><a href="/contact">Все способы связи →</a><a href="/invite">Пригласить на служение →</a></div>
        </div>
      </div>
    </section>
  </>
}
