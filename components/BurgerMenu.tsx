"use client"
import {spaces} from "./ecosystem.mjs"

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
const searchable = [...directSections, ...navigationGroups.flatMap(g=>g.links.map(l=>({href:l.href,title:l.title,category:g.title,keywords:g.description})))].filter((item,i,items)=>items.findIndex(other=>other.href===item.href)===i)
const normalize = (value:string) => value.toLocaleLowerCase("ru").replace(/ё/g,"е")

export default function BurgerMenu({ base: _base = "" }: { base?: string }) {
  const [open, setOpen] = useState(false)
  const [sound, setSound] = useState(false)
  const [query, setQuery] = useState("")
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean)
  const results = words.length ? searchable.filter(item=>words.every(word=>normalize(`${item.title} ${item.category} ${item.keywords}`).includes(word))) : []
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement|null>(null)
  const close = (restore=false) => { setOpen(false); if (restore) requestAnimationFrame(()=>opener.current?.focus()) }
  function show() {
    opener.current=document.activeElement instanceof HTMLElement?document.activeElement:button.current
    try { setSound(localStorage.getItem("christinyou-interface-sound-v1")==="on") } catch {}
    setQuery("")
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
    const frame=requestAnimationFrame(()=>panel.current?.querySelector<HTMLElement>("a[href],summary")?.focus({preventScroll:true}))
    addEventListener("keydown", k)
    document.documentElement.style.overflow = "hidden"
    return () => { cancelAnimationFrame(frame);removeEventListener("keydown", k); document.documentElement.style.overflow = previousOverflow }
  }, [open])
  return (
    <div className="burger">
      <button ref={button} type="button" className={`burger__btn${open ? " is-open" : ""}`} aria-label={open ? "Закрыть меню" : "Открыть меню"} aria-expanded={open} aria-controls="burger-panel" onClick={()=>open?close(true):show()}><span/><span/><span/></button>
      {open && <div className="burger__back" onClick={()=>close(true)}/>}
      <div ref={panel} className={`burger__panel${open ? " is-open" : ""}`} id="burger-panel" hidden={!open}>
        <div className="burger__welcome"><img src="/img/daniil-white-1.webp" width="64" height="64" alt=""/><div><strong>Куда отправимся?</strong><a href="/guide" className="textlink" onClick={()=>close()}>С чего начать? →</a></div></div>
        <button type="button" className="btn btn--dark" style={{width:"100%",minHeight:46,justifyContent:"center",margin:"4px 0 8px",background:"var(--peach)",color:"var(--ink)",border:"1px solid var(--line)"}} onClick={()=>{close();requestAnimationFrame(()=>dispatchEvent(new Event("ci-daniil-open")))}}>Спросить Даниила о разделе →</button>
        <div style={{margin:"8px 0 14px",display:"grid",gap:6}}>
          <label htmlFor="ci-menu-search" style={{fontWeight:700}}>Найти раздел</label>
          <input id="ci-menu-search" type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Например: Библия, игры, молитва" style={{width:"100%",minHeight:46,padding:"10px 12px",border:"1px solid var(--line)",borderRadius:14,background:"var(--card)",color:"var(--ink)",fontSize:"1rem"}} />
        </div>
        {words.length ? <nav className="ci-menu-groups" aria-label="Результаты поиска разделов">
          <p role="status" style={{margin:"4px 0 10px"}}>{results.length ? "Найдено: "+results.length : "Ничего не найдено. Попробуй другое слово."}</p>
          <div className="ci-menu-links">{results.map(item=><a key={item.href} href={item.href} onClick={()=>close()}><span><strong>{item.title}</strong><small style={{display:"block",marginTop:4,fontWeight:400}}>{item.category}</small></span><span aria-hidden="true">→</span></a>)}</div>
          <button type="button" className="btn btn--dark" onClick={()=>{setQuery("");panel.current?.querySelector<HTMLInputElement>("#ci-menu-search")?.focus()}}>Показать все разделы</button>
          <p><a className="textlink" href="/search" onClick={()=>close()}>Поиск по материалам сайта →</a></p>
        </nav> : <>
        <div className="ci-menu-quick">{spaces.map(space=><a key={space.id} href={space.href} onClick={()=>close()}>{space.label}</a>)}<a href="/search" onClick={()=>close()}>Поиск</a><a href="/saved" onClick={()=>close()}>Избранное</a></div>
        <nav className="ci-menu-groups" aria-label="Все разделы сайта">
          {navigationGroups.map(g=><details className="ci-menu-group" name="ci-menu-group" key={g.id} data-tone={g.tone}>
            <summary><span><strong>{g.title}</strong><small>{g.description}</small></span><span className="ci-menu-chevron" aria-hidden="true">⌄</span></summary>
            <div className="ci-menu-links">{g.id==="materials"&&<><a href="/bible" onClick={()=>close()}>Библия<span aria-hidden="true">→</span></a><a href="/academy" onClick={()=>close()}>Школа единения со Христом<span aria-hidden="true">→</span></a></>}{g.id==="community"&&<><a href="/activities" onClick={()=>close()}>Игровая зона<span aria-hidden="true">→</span></a><a href="/activities?view=creative" onClick={()=>close()}>Творческая мастерская<span aria-hidden="true">→</span></a></>}{g.id==="contact"&&<a href={SUPPORT_URL} onClick={()=>close()}>Техподдержка<span aria-hidden="true">→</span></a>}{g.links.map(l=><a key={l.href} href={l.href} onClick={()=>close()}>{l.title}<span aria-hidden="true">→</span></a>)}</div>
          </details>)}
        </nav>
        </>}
        <div className="ci-menu-quick ci-menu-utilities">
          <button type="button" onClick={()=>{close();dispatchEvent(new Event("ci-dock-back"))}}>← Назад</button>
          <button type="button" aria-pressed={sound} onClick={()=>{dispatchEvent(new Event("ci-dock-sound"));setSound(v=>!v)}}>Звук: {sound?"вкл.":"выкл."}</button>
          <a href="/#top" onClick={()=>close()}>Наверх ↑</a>
        </div>
        <div className="burger__cta">
          <a className="btn btn--dark" href="https://t.me/cuoredidio" onClick={()=>close()}>Войти в чат</a>
          <a className="btn btn--accent" href="https://t.me/daniilbielikov" onClick={()=>close()}>Написать мне</a>
        </div>
      </div>
    </div>
  )
}
