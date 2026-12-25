"use client"

import {useEffect,useRef,useState} from "react"
import s from "./ToTop.module.css"

export default function ToTop() {
  const [available,setAvailable]=useState(false),[open,setOpen]=useState(false),[p,setP]=useState(0)
  const panel=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    let raf=0
    const update=()=>{
      cancelAnimationFrame(raf)
      raf=requestAnimationFrame(()=>{
        const max=document.documentElement.scrollHeight-innerHeight
        setAvailable(max>80)
        setP(max>0?Math.max(0,Math.min(1,scrollY/max)):0)
      })
    }
    update()
    const observer=new ResizeObserver(update);observer.observe(document.body)
    addEventListener("scroll",update,{passive:true});addEventListener("resize",update)
    return()=>{cancelAnimationFrame(raf);observer.disconnect();removeEventListener("scroll",update);removeEventListener("resize",update)}
  },[])
  useEffect(()=>{
    if(!open)return
    const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!panel.current?.contains(e.target)&&!trigger.current?.contains(e.target))setOpen(false)}
    const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus()}}
    document.addEventListener("pointerdown",outside);document.addEventListener("keydown",key)
    return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",key)}
  },[open])
  function move(direction:"top"|"up"|"down"|"bottom"){
    const behavior=matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"?"instant":"smooth"
    if(direction==="top"||direction==="bottom")window.scrollTo({top:direction==="top"?0:document.documentElement.scrollHeight,behavior})
    else window.scrollBy({top:Math.round(innerHeight*.6)*(direction==="up"?-1:1),behavior})
  }
  const R=22,C=2*Math.PI*R
  return <>
    <button ref={trigger} type="button" className={`totop ${s.trigger}${available?" is-on":""}`} aria-expanded={open} aria-controls={open?"ci-scroll-controls":undefined} aria-label="Прокрутка страницы вверх и вниз" title="Прокрутка вверх и вниз" tabIndex={available?0:-1} onClick={()=>setOpen(!open)}>
      <svg className="totop__ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={R} fill="none" stroke="rgba(217,113,78,.2)" strokeWidth="3"/>
        <circle cx="24" cy="24" r={R} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C*(1-p)} transform="rotate(-90 24 24)"/>
      </svg>
      <svg className="totop__arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17V4m-4 4 4-4 4 4m6-1v13m-4-4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
    {open&&available&&<div ref={panel} id="ci-scroll-controls" className={s.panel} role="group" aria-label="Управление прокруткой" data-no-sound>
      <div className={s.head}><strong>Прокрутка</strong><span>{Math.round(p*100)}%</span><button type="button" onClick={()=>{setOpen(false);trigger.current?.focus()}} aria-label="Закрыть управление прокруткой">×</button></div>
      <button type="button" onClick={()=>move("top")} disabled={p<.001}>⇈ В начало</button>
      <button type="button" onClick={()=>move("up")} disabled={p<.001}>↑ Чуть выше</button>
      <button type="button" onClick={()=>move("down")} disabled={p>.999}>↓ Чуть ниже</button>
      <button type="button" onClick={()=>move("bottom")} disabled={p>.999}>⇊ В конец</button>
    </div>}
  </>
}
