"use client"
import {spaces} from "./ecosystem.mjs"

import { useEffect, useRef, useState } from "react"
import { navigationGroups } from "@/lib/site-navigation"
import {SUPPORT_URL} from "./support-answers.mjs"

export default function BurgerMenu({ base: _base = "" }: { base?: string }) {
  const [open, setOpen] = useState(false)
  const [sound, setSound] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement|null>(null)
  const close = (restore=false) => { setOpen(false); if (restore) requestAnimationFrame(()=>opener.current?.focus()) }
  function show() {
    opener.current=document.activeElement instanceof HTMLElement?document.activeElement:button.current
    try { setSound(localStorage.getItem("christinyou-interface-sound-v1")==="on") } catch {}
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
      const links=Array.from(panel.current?.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),summary")??[]).filter(el=>el.getClientRects().length>0)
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
        <div className="ci-menu-quick">{spaces.map(space=><a key={space.id} href={space.href} onClick={()=>close()}>{space.label}</a>)}<a href="/search" onClick={()=>close()}>Поиск</a><a href="/saved" onClick={()=>close()}>Избранное</a></div>
        <nav className="ci-menu-groups" aria-label="Все разделы сайта">
          {navigationGroups.map(g=><details className="ci-menu-group" name="ci-menu-group" key={g.id} data-tone={g.tone}>
            <summary><span><strong>{g.title}</strong><small>{g.description}</small></span><span className="ci-menu-chevron" aria-hidden="true">⌄</span></summary>
            <div className="ci-menu-links">{g.id==="materials"&&<><a href="/bible" onClick={()=>close()}>Библия<span aria-hidden="true">→</span></a><a href="/academy" onClick={()=>close()}>Школа единения со Христом<span aria-hidden="true">→</span></a></>}{g.id==="community"&&<><a href="/activities" onClick={()=>close()}>Игровая зона<span aria-hidden="true">→</span></a><a href="/activities?view=creative" onClick={()=>close()}>Творческая мастерская<span aria-hidden="true">→</span></a></>}{g.id==="contact"&&<a href={SUPPORT_URL} onClick={()=>close()}>Техподдержка<span aria-hidden="true">→</span></a>}{g.links.map(l=><a key={l.href} href={l.href} onClick={()=>close()}>{l.title}<span aria-hidden="true">→</span></a>)}</div>
          </details>)}
        </nav>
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
