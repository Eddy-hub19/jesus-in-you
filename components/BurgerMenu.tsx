"use client"
import {publicSpaces as spaces,isPublicHref} from "@/lib/public-scope.mjs"

import { useEffect, useRef, useState } from "react"
import { navigationGroups } from "@/lib/site-navigation"
import {SUPPORT_URL} from "./support-answers.mjs"

const directSections = [
  {href:"/bible",title:"Читать Библию",category:"Библия",keywords:"писание стих глава евангелие"},
  {href:"/academy",title:"Начать обучение",category:"Школа",keywords:"уроки курсы ученичество"},
  {href:"/account",title:"Моё пространство",category:"Личный кабинет",keywords:"профиль регистрация вход"},
  {href:"/ministry-hub",title:"Материалы служения",category:"Служение",keywords:"проповеди статьи книги"},
  {href:"/activities",title:"Игры и викторины",category:"Игровая зона",keywords:"игра тест вопросы даниил"},
  {href:"/activities?view=creative",title:"Творческая мастерская",category:"Игровая зона",keywords:"творчество"},
  {href:"/word",title:"Слово дня",category:"Чтение",keywords:"ежедневное размышление"},
  {href:"/journal",title:"Молитвенный дневник",category:"Моё пространство",keywords:"молитва записи"},
  {href:"/saved",title:"Избранное",category:"Моё пространство",keywords:"сохраненное закладки"},
  {href:"/guide",title:"С чего начать?",category:"Помощь",keywords:"первый раз новичок навигация"},
  {href:SUPPORT_URL,title:"Техподдержка",category:"Помощь",keywords:"ошибка помощь"},
]
const searchable = [...directSections, ...navigationGroups.flatMap(g=>g.links.map(l=>({href:l.href,title:l.title,category:g.title,keywords:g.description})))].filter((item,i,items)=>isPublicHref(item.href)&&items.findIndex(other=>other.href===item.href)===i)
const normalize = (value:string) => value.toLocaleLowerCase("ru").replace(/ё/g,"е")

const quickIcons = ["⌂", "♡", "✧", "▤"]
const groupIcon = (title: string) => /служение/i.test(title) ? "♡" : /библиотека/i.test(title) ? "▤" : /медиа/i.test(title) ? "▷" : /сообщество/i.test(title) ? "✦" : /контакт/i.test(title) ? "↗" : "✧"

const scenes = {
  start: {image:"/img/daniil-original-hello.webp",title:"Куда отправимся?",line:""},
  bible: {image:"/img/daniil-original-read.webp",title:"Откроем Писание?",line:"Читай, размышляй и открывай контекст."},
  school: {image:"/img/daniil-role-teacher-still.webp",title:"Будем учиться вместе",line:"Выбери урок и двигайся в своём темпе."},
  personal: {image:"/img/daniil-original-quiet.webp",title:"Твоё пространство",line:"Дневник, профиль и сохранённые материалы."},
  ministry: {image:"/img/daniil-original-guide.webp",title:"Познакомимся ближе?",line:"История, служение и материалы."},
  library: {image:"/img/daniil-original-read.webp",title:"Есть что исследовать!",line:"Книги, статьи и библейские темы."},
  media: {image:"/img/daniil-original-celebrate.webp",title:"Посмотрим и послушаем",line:"Фото, видео и аудиоматериалы."},
  community: {image:"/img/daniil-original-quiet.webp",title:"Мы не одни",line:"Общение, молитва и совместные активности."},
  search: {image:"/img/daniil-original-think.webp",title:"Давай найдём нужное",line:"Введи тему или название раздела."},
} as const
const sceneFor = (value:string):keyof typeof scenes => /библиотек|materials/i.test(value)?"library":/библия|\/bible/i.test(value)?"bible":/школ|academy/i.test(value)?"school":/пространств|избран|account|saved/i.test(value)?"personal":/медиа/i.test(value)?"media":/сообщество|контакт|community/i.test(value)?"community":/поиск|search/i.test(value)?"search":"ministry"

export default function BurgerMenu({ base: _base = "" }: { base?: string }) {
  const [open, setOpen] = useState(false)
  const [sound, setSound] = useState(false)
  const [query, setQuery] = useState("")
  const [scene,setScene]=useState<keyof typeof scenes>("start")
  const activeScene=scenes[query.trim()?"search":scene]
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean)
  const results = words.length ? searchable.filter(item=>words.every(word=>normalize(`${item.title} ${item.category} ${item.keywords}`).includes(word))).map(item=>{const title=normalize(item.title),phrase=words.join(" ");return {item,score:(title===phrase?100:title.startsWith(phrase)?50:0)+words.reduce((sum,word)=>sum+(title.includes(word)?10:0),0)}}).sort((a,b)=>b.score-a.score).map(x=>x.item) : []
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement|null>(null)
  const close = (restore=false) => { setOpen(false); if (restore) requestAnimationFrame(()=>opener.current?.focus()) }
  function show() {
    opener.current=document.activeElement instanceof HTMLElement?document.activeElement:button.current
    try { setSound(localStorage.getItem("christinyou-interface-sound-v1")==="on") } catch {}
    setQuery("")
    setScene("start")
    setOpen(true)
  }
  useEffect(()=>{
    const showMenu=()=>show()
    addEventListener("ci-open-menu",showMenu)
    return()=>removeEventListener("ci-open-menu",showMenu)
  },[])
  useEffect(() => {
    if (!open) return
    const previousOverflow = document.documentElement.style.overflow
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") { close(true); return }
      if (e.key !== "Tab") return
      const links=Array.from(panel.current?.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),input:not([disabled]),summary")??[]).filter(el=>el.getClientRects().length>0)
      const controls = [button.current, ...links].filter((x): x is HTMLElement => !!x)
      const first=controls[0],last=controls.at(-1)
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
    }
    const frame=requestAnimationFrame(()=>{
      if(panel.current) panel.current.scrollTop=0
      panel.current?.querySelector<HTMLElement>("a[href],summary")?.focus({preventScroll:true})
    })
    addEventListener("keydown", k)
    document.documentElement.style.overflow = "hidden"
    return () => { cancelAnimationFrame(frame);removeEventListener("keydown", k); document.documentElement.style.overflow = previousOverflow }
  }, [open])
  return (
    <div className="burger">
      <button ref={button} type="button" className={`burger__btn${open ? " is-open" : ""}`} aria-label={open ? "Закрыть меню" : "Открыть меню"} aria-expanded={open} aria-controls="burger-panel" onClick={()=>open?close(true):show()}><span/><span/><span/></button>
      {open && <div className="burger__back" onClick={()=>close(true)}/>}
      <div ref={panel} className={`burger__panel${open ? " is-open" : ""}`} id="burger-panel" hidden={!open}>
        <button type="button" className="ci-menu-close" aria-label="Закрыть главное меню" onClick={()=>close(true)}>×</button>
        <div className="ci-menu-guide-column">
        <div className="burger__welcome"><span className="ci-menu-portrait"><img key={activeScene.image} src={activeScene.image} width="88" height="88" alt=""/></span><div className="ci-menu-scene-copy"><div aria-live="polite" aria-atomic="true"><strong>{activeScene.title}</strong>{activeScene.line&&<small>{activeScene.line}</small>}</div><button type="button" className="textlink ci-menu-inline-ask" onClick={()=>{close();requestAnimationFrame(()=>dispatchEvent(new Event("ci-daniil-open")))}}>Спросить Даниила →</button></div></div>
        <div className="ci-menu-searchbox" >

          <input id="ci-menu-search" type="search" value={query} onFocus={()=>setScene("search")} onChange={event=>setQuery(event.target.value)} onKeyDown={event=>{if(event.key==="Enter"&&results.length){event.preventDefault();panel.current?.querySelector<HTMLAnchorElement>("nav[aria-label=\"Результаты поиска разделов\"] a")?.focus()}}} aria-describedby={words.length?"ci-menu-search-help":undefined} aria-label="Найти раздел" placeholder="Найти раздел…" style={{width:"100%",minHeight:46,padding:"10px 12px 10px 40px",border:"1px solid var(--line)",borderRadius:14,background:"var(--card)",color:"var(--ink)",fontSize:"1rem"}} />
        </div>
        </div>
        <div className="ci-menu-content-column">
        {words.length ? <nav className="ci-menu-groups" aria-label="Результаты поиска разделов">
          <p id="ci-menu-search-help" role="status" style={{margin:"4px 0 10px"}}>{results.length ? "Найдено: "+results.length+". Enter — перейти к первому результату." : "Ничего не найдено. Попробуй другое слово."}</p>
          <div className="ci-menu-links">{results.map(item=><a key={item.href} href={item.href} onClick={()=>close()}><span><strong>{item.title}</strong><small style={{display:"block",marginTop:4,fontWeight:400}}>{item.category}</small></span><span aria-hidden="true">→</span></a>)}</div>
          <button type="button" className="btn btn--dark" onClick={()=>{setQuery("");panel.current?.querySelector<HTMLInputElement>("#ci-menu-search")?.focus()}}>Показать все разделы</button>
          <p><a className="textlink" href="/search" onClick={()=>close()}>Поиск по материалам сайта →</a></p>
        </nav> : <>
        <div className="ci-menu-quick ci-menu-destinations">{spaces.map((space,index)=><a key={space.id} href={space.href} onFocus={()=>setScene(sceneFor(space.label+" "+space.href))} onPointerEnter={e=>{if(e.pointerType==="mouse")setScene(sceneFor(space.label+" "+space.href))}} onClick={()=>close()}><span className="ci-menu-symbol" aria-hidden="true">{quickIcons[index] ?? "✧"}</span><span>{space.label}</span></a>)}</div>
        <nav className="ci-menu-groups" aria-label="Все разделы сайта">
          {navigationGroups.map(g=><details className="ci-menu-group" name="ci-menu-group" key={g.id} data-tone={g.tone}>
            <summary onFocus={()=>setScene(sceneFor(g.title))} onPointerEnter={e=>{if(e.pointerType==="mouse")setScene(sceneFor(g.title))}} onClick={()=>setScene(sceneFor(g.title))}><span className="ci-menu-symbol ci-menu-group-icon" aria-hidden="true">{groupIcon(g.title)}</span><span className="ci-menu-group-copy"><strong>{g.title}</strong><small>{g.description}</small></span><span className="ci-menu-chevron" aria-hidden="true">⌄</span></summary>
            <div className="ci-menu-links">{g.id==="contact"&&<a href={SUPPORT_URL} onClick={()=>close()}>Техподдержка<span aria-hidden="true">→</span></a>}{g.links.map(l=><a key={l.href} href={l.href} onClick={()=>close()}>{l.title}<span aria-hidden="true">→</span></a>)}</div>
          </details>)}
        </nav>
        </>}
        <div className="ci-menu-quick ci-menu-utilities">
          <button type="button" onClick={()=>{close();dispatchEvent(new Event("ci-dock-back"))}}>← Назад</button>
          <button type="button" aria-pressed={sound} onClick={()=>{dispatchEvent(new Event("ci-dock-sound"));setSound(v=>!v)}}>Звук: {sound?"вкл.":"выкл."}</button>
          <a href="/search" onClick={()=>close()}>Поиск ↗</a>
        </div>
        <div className="burger__cta">
          <a className="btn btn--dark" href="https://t.me/nuovacreatura" onClick={()=>close()}>Войти в чат</a>
          <a className="btn btn--accent" href="https://t.me/daniilbielikov" onClick={()=>close()}>Написать мне</a>
        </div>
        </div>
      </div>
      <style>{`
        #burger-panel { overscroll-behavior: contain; scrollbar-width: thin; }
        #burger-panel.is-open { animation: ci-menu-arrive .32s cubic-bezier(.2,.8,.2,1) both; }
        .burger__back { backdrop-filter: blur(5px); -webkit-backdrop-filter: blur(5px); animation: ci-menu-fade .22s ease both; }
        #burger-panel .burger__welcome { position:relative; isolation:isolate; overflow:hidden; min-height:100px; gap:12px; padding:12px; border-radius:24px; box-shadow:inset 0 1px 0 rgba(255,255,255,.25); }
        #burger-panel .burger__welcome::before { content:""; position:absolute; z-index:-1; inset:0; pointer-events:none; background:radial-gradient(ellipse at 10% 35%,rgba(255,255,255,.36),transparent 56%),radial-gradient(ellipse at 100% 100%,rgba(155,132,203,.14),transparent 60%); }
        #burger-panel .ci-menu-portrait { flex:0 0 88px; width:88px; height:88px; display:grid; place-items:center; position:relative; background:radial-gradient(circle,rgba(255,255,255,.6),transparent 70%); border-radius:50%; }
        #burger-panel .ci-menu-portrait img { width:88px; height:88px; object-fit:contain; filter:drop-shadow(0 5px 5px rgba(63,41,61,.15)); animation:ci-menu-wave .58s cubic-bezier(.2,.8,.2,1) both; }
        #burger-panel .burger__welcome strong { line-height:1.13; font-size:clamp(1.05rem,3.8vw,1.35rem); }
        #burger-panel .ci-menu-scene-copy { min-width:0; flex:1; display:grid; gap:5px; }
        #burger-panel .ci-menu-scene-copy small { display:block; font-size:.8rem; line-height:1.35; margin-top:4px; }
        #burger-panel .burger__welcome .textlink { text-underline-offset:4px; }
        #burger-panel .ci-menu-ask { gap:8px; border-radius:18px; box-shadow:0 5px 12px rgba(35,25,45,.12); font-weight:700; }
        #burger-panel .ci-menu-spark { font-size:1.2em; color:inherit; }
        #burger-panel .ci-menu-searchbox { position:relative; }
        #burger-panel .ci-menu-searchbox::after { content:""; width:12px; height:12px; border:2px solid currentColor; border-radius:50%; position:absolute; left:15px; bottom:17px; opacity:.65; pointer-events:none; box-shadow:none; }
        #burger-panel .ci-menu-searchbox::before { content:""; width:7px; height:2px; background:currentColor; position:absolute; left:26px; bottom:14px; transform:rotate(45deg); opacity:.65; pointer-events:none; z-index:1; }
        #burger-panel .ci-menu-searchbox input:focus { outline:2px solid var(--accent,var(--ink)); outline-offset:2px; }
        #burger-panel .ci-menu-destinations { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin-bottom:12px; }
        #burger-panel .ci-menu-destinations a { display:flex; align-items:center; justify-content:flex-start; gap:8px; min-width:0; min-height:50px; padding:8px 10px; text-align:left; font-size:.9rem; line-height:1.2; border-radius:16px; }
        #burger-panel .ci-menu-destinations a > span:last-child { min-width:0; overflow-wrap:anywhere; }
        #burger-panel .ci-menu-symbol { display:grid; place-items:center; flex:0 0 30px; width:30px; height:30px; border-radius:11px; color:inherit; background:color-mix(in srgb,currentColor 8%,transparent); font-size:20px; font-weight:500; line-height:1; }
        #burger-panel .ci-menu-search-icon { position:relative; }
        #burger-panel .ci-menu-search-icon::before { content:""; width:10px; height:10px; border:1.8px solid currentColor; border-radius:50%; }
        #burger-panel .ci-menu-search-icon::after { content:""; position:absolute; width:6px; height:1.8px; background:currentColor; transform:rotate(45deg); top:20px; left:19px; }
        #burger-panel .ci-menu-group { border-radius:20px; overflow:hidden; box-shadow:inset 0 1px 0 rgba(255,255,255,.16); transition:box-shadow .2s ease, transform .2s ease; }
        #burger-panel .ci-menu-group summary { display:flex; align-items:center; justify-content:flex-start; gap:11px; padding:12px; }
        #burger-panel .ci-menu-group-icon { flex-basis:40px; width:40px; height:40px; border-radius:14px; font-size:23px; }
        #burger-panel .ci-menu-group-copy { flex:1; min-width:0; display:grid; gap:4px; }
        #burger-panel .ci-menu-group-copy strong { font-size:1.02rem; line-height:1.24; }
        #burger-panel .ci-menu-group-copy small { display:block; line-height:1.35; font-size:.82rem; }
        #burger-panel .ci-menu-chevron { flex:0 0 auto; transition:transform .24s ease; }
        #burger-panel .ci-menu-group[open] .ci-menu-chevron { transform:rotate(180deg); }
        #burger-panel .ci-menu-group[open] .ci-menu-links { animation:ci-menu-arrive .25s ease both; }
        #burger-panel.is-open .ci-menu-destinations a { animation:ci-menu-arrive .28s ease both; }
        #burger-panel.is-open .ci-menu-destinations a:nth-child(2n) { animation-delay:25ms; }
        #burger-panel.is-open .ci-menu-group { animation:ci-menu-arrive .34s ease both; }
        #burger-panel.is-open .ci-menu-group:nth-child(2) { animation-delay:35ms; }
        #burger-panel.is-open .ci-menu-group:nth-child(3) { animation-delay:70ms; }
        #burger-panel.is-open .ci-menu-group:nth-child(n+4) { animation-delay:105ms; }
        #burger-panel :is(a,button,summary) { -webkit-tap-highlight-color:transparent; transition:transform .16s ease,box-shadow .18s ease; }
        #burger-panel :is(.ci-menu-destinations a,.ci-menu-ask,.ci-menu-group summary):active { transform:scale(.975); }
        #burger-panel :is(a,button,summary):focus-visible { outline:2px solid currentColor; outline-offset:2px; }
        @media(hover:hover) { #burger-panel .ci-menu-destinations a:hover,#burger-panel .ci-menu-ask:hover { transform:translateY(-2px); box-shadow:0 6px 14px rgba(35,25,45,.12); } #burger-panel .ci-menu-group:hover { box-shadow:0 5px 15px rgba(35,25,45,.1); } }
        @keyframes ci-menu-arrive { from { opacity:0; transform:translateY(8px); } to {opacity:1;transform:translateY(0);} }
        @keyframes ci-menu-fade { from {opacity:0;} to {opacity:1;} }
        @keyframes ci-menu-wave { from {opacity:.65;transform:translateY(9px) rotate(-5deg);} to {opacity:1;transform:translateY(0) rotate(0);} }
        #burger-panel .ci-menu-guide-column,#burger-panel .ci-menu-content-column {display:contents;}
        @media(min-width:1000px) {
          #burger-panel.is-open { position:fixed; inset:88px 24px 24px; width:auto; max-width:1440px; height:auto; max-height:none; margin-inline:auto; display:grid; grid-template-columns:minmax(260px,.68fr) minmax(0,1.32fr); align-items:start; gap:24px; padding:24px; border-radius:28px; overflow:auto; }
          #burger-panel .ci-menu-guide-column {display:grid; gap:10px; min-width:0; position:sticky; top:0;}
          #burger-panel .ci-menu-content-column {display:grid; gap:12px; min-width:0;}
          #burger-panel .burger__welcome {min-height:230px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:8px; padding:18px;}
          #burger-panel .ci-menu-portrait {flex:0 0 132px; width:132px; height:132px;}
          #burger-panel .ci-menu-portrait img {width:132px; height:132px;}
          #burger-panel .burger__welcome strong {font-size:clamp(1.25rem,2vw,1.8rem);}
          #burger-panel .ci-menu-scene-copy {flex:0; gap:9px;}
          #burger-panel .ci-menu-scene-copy small {font-size:.95rem;}
          #burger-panel .ci-menu-destinations {grid-template-columns:repeat(3,minmax(0,1fr)); margin:0;}
          #burger-panel .ci-menu-destinations a {min-height:64px; font-size:1rem;}
          #burger-panel .ci-menu-groups[aria-label="Все разделы сайта"] {display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; align-items:start;}
          #burger-panel .ci-menu-group {margin:0;}
          #burger-panel .ci-menu-group[open] {grid-column:1/-1;}
          #burger-panel .ci-menu-group summary {min-height:88px;}
          #burger-panel .ci-menu-group-copy strong {font-size:1.13rem;}
          #burger-panel .ci-menu-group-copy small {font-size:.9rem;}
          #burger-panel .ci-menu-group[open] .ci-menu-links {display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px;}
        }
        #burger-panel .ci-menu-close{position:absolute;right:13px;top:13px;z-index:2;width:44px;height:44px;border:1px solid var(--line);border-radius:50%;background:var(--card);color:var(--ink);font-size:24px;line-height:1;cursor:pointer}
        #burger-panel .ci-menu-inline-ask{background:none;border:0;padding:0;text-align:inherit;color:inherit;font:inherit;cursor:pointer;text-decoration:underline}
        #burger-panel .ci-menu-searchbox{margin:8px 0}
        @media(max-width:999px){
          #burger-panel.is-open{position:fixed;inset:max(8px,env(safe-area-inset-top)) 8px max(8px,env(safe-area-inset-bottom));width:auto;max-width:none;height:max-content;max-height:calc(100dvh - max(16px,env(safe-area-inset-top) + env(safe-area-inset-bottom)));padding:10px;overflow:auto;box-sizing:border-box;margin:0}
          #burger-panel .burger__welcome{min-height:64px;padding:5px 48px 5px 7px;gap:8px;border-radius:20px}
          #burger-panel .ci-menu-portrait,#burger-panel .ci-menu-portrait img{width:50px;height:50px;flex-basis:50px}
          #burger-panel .burger__welcome strong{font-size:1rem;margin:0}
          #burger-panel .ci-menu-scene-copy{gap:0}
          #burger-panel .ci-menu-scene-copy small{display:none}
          #burger-panel .ci-menu-inline-ask{min-height:28px!important;font-size:.81rem}
          #burger-panel .ci-menu-searchbox input{font-size:16px!important;min-height:44px!important;padding-block:6px!important}
          #burger-panel .ci-menu-destinations{gap:6px;margin:0 0 8px}
          #burger-panel .ci-menu-destinations a{min-height:44px;padding:5px 7px;gap:6px;font-size:.84rem;border-radius:13px}
          #burger-panel .ci-menu-symbol{width:26px;height:26px;flex-basis:26px;font-size:17px}
          #burger-panel .ci-menu-groups[aria-label="Все разделы сайта"]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
          #burger-panel .ci-menu-group{margin:0;border-radius:14px}
          #burger-panel .ci-menu-group summary{min-height:52px;padding:6px 7px;gap:5px}
          #burger-panel .ci-menu-group-copy strong{font-size:.84rem;line-height:1.15;overflow-wrap:anywhere}
          #burger-panel .ci-menu-group-copy small{display:none}
          #burger-panel .ci-menu-group-icon{width:25px;height:25px;flex-basis:25px;font-size:17px}
          #burger-panel .ci-menu-group[open]{grid-column:1/-1}
          #burger-panel .ci-menu-group:last-child:not([open]){grid-column:1/-1}
          #burger-panel .ci-menu-utilities{gap:5px;margin:8px 0 0}
          #burger-panel .ci-menu-utilities :is(a,button){min-height:44px;padding:5px;font-size:.78rem}
          #burger-panel .burger__cta{gap:6px;margin-top:6px}
          #burger-panel .burger__cta .btn{min-height:44px;padding:5px;font-size:.83rem}
        }
        @media(prefers-reduced-motion:reduce) { #burger-panel,#burger-panel *, .burger__back { animation:none !important; transition:none !important; transform:none !important; } }
        html[data-motion=off] #burger-panel,html[data-motion=off] #burger-panel *,html[data-motion=off] .burger__back {animation:none !important;transition:none !important;}
      `}</style>
    </div>
  )
}
