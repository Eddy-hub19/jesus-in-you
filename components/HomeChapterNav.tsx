"use client"
import { useEffect, useState } from "react"
import s from "./HomeChapterNav.module.css"
const chapters=[
  {id:"hero",label:"Главная"},
  {id:"about",label:"Обо мне"},
  {id:"story",label:"История"},
  {id:"ministry",label:"Служение"},
  {id:"life-gallery",label:"Галерея"},
  {id:"home-books",label:"Книги"},
  {id:"blog",label:"Блог"},
  {id:"testimonies",label:"Свидетельства"},
  {id:"connect-ministry",label:"Связь"},
  {id:"support",label:"Поддержка"},
]
export default function HomeChapterNav() {
  const [available,setAvailable]=useState<typeof chapters>([])
  const [active,setActive]=useState("hero")
  const [progress,setProgress]=useState(0)
  useEffect(()=>{
    const entries=chapters.flatMap(c=>{const el=document.getElementById(c.id);return el?[{...c,el}]:[]})
    setAvailable(entries.map(({el:_,...c})=>c))
    let frame=0
    const update=()=>{
      frame=0
      let current=entries[0]?.id||"hero"
      for(const entry of entries)if(entry.el.getBoundingClientRect().top<=155)current=entry.id
      setActive(current)
      const max=document.documentElement.scrollHeight-window.innerHeight
      setProgress(max>0?Math.min(1,Math.max(0,window.scrollY/max)):0)
    }
    const queue=()=>{if(!frame)frame=requestAnimationFrame(update)}
    update();addEventListener("scroll",queue,{passive:true});addEventListener("resize",queue)
    return ()=>{removeEventListener("scroll",queue);removeEventListener("resize",queue);if(frame)cancelAnimationFrame(frame)}
  },[])
  function jump(id:string) {
    const target=document.getElementById(id)
    if(!target)return
    history.pushState(null,"","#"+id)
    target.scrollIntoView({behavior:document.documentElement.dataset.motion==="off"||matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})
  }
  if(!available.length)return null
  return <nav className={s.nav} aria-label="Разделы главной страницы">
    <div className={s.inner}>
      <span className={s.caption}>Разделы</span>
      <div className={s.links}>{available.map(c=><a key={c.id} href={"#"+c.id} aria-current={active===c.id?"location":undefined}>{c.label}</a>)}</div>
      <label className={s.select}><span className="sr-only">Перейти к разделу</span>
        <select value={active} onChange={e=>jump(e.target.value)}>{available.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select>
      </label>
    </div>
    <div className={s.progress} aria-hidden="true"><span style={{transform:"scaleX("+progress+")"}}/></div>
  </nav>
}
