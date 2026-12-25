"use client"
import { useEffect, useState } from "react"
import s from "./HomeChapterNav.module.css"
import DaniilMoment from "./DaniilMoment"
const chapters=[
  {id:"hero",label:"Главная"},
  {id:"home-start",label:"Знакомство"},
  {id:"blog",label:"Публикации"},
  {id:"connect-ministry",label:"Связь"},
  {id:"home-directory",label:"Все разделы"},
  {id:"home-ministry",label:"Служение"},
  {id:"home-community",label:"Общение"},
  {id:"home-library",label:"Материалы"},
  {id:"home-support",label:"Поддержка"},
]
function revealTarget(id:string) {
  const target=document.getElementById(id)
  let changed=false
  for(let parent=target?.parentElement?.closest("details");parent;parent=parent.parentElement?.closest("details")){
    if(!parent.open){parent.open=true;changed=true}
  }
  return {target,changed}
}
function hashId(hash:string){
  try{return decodeURIComponent(hash.slice(1))}catch{return hash.slice(1)}
}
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
    const revealHash=()=>{
      const {target,changed}=revealTarget(hashId(location.hash))
      if(changed&&target)requestAnimationFrame(()=>target.scrollIntoView({behavior:"instant"}))
      queue()
    }
    const onAnchor=(event:MouseEvent)=>{
      if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
      const anchor=event.target instanceof Element?event.target.closest<HTMLAnchorElement>("a[href]"):null
      if(!anchor||anchor.target==="_blank")return
      const url=new URL(anchor.href,location.href)
      if(url.origin===location.origin&&url.pathname===location.pathname&&url.search===location.search&&url.hash)revealTarget(hashId(url.hash))
    }
    update();revealHash();addEventListener("scroll",queue,{passive:true});addEventListener("resize",queue)
    addEventListener("hashchange",revealHash);addEventListener("popstate",revealHash)
    document.addEventListener("click",onAnchor,true);document.addEventListener("toggle",queue,true)
    return ()=>{removeEventListener("scroll",queue);removeEventListener("resize",queue);removeEventListener("hashchange",revealHash);removeEventListener("popstate",revealHash);document.removeEventListener("click",onAnchor,true);document.removeEventListener("toggle",queue,true);if(frame)cancelAnimationFrame(frame)}
  },[])
  function jump(id:string) {
    const {target}=revealTarget(id)
    if(!target)return
    history.pushState(null,"","#"+id)
    target.scrollIntoView({behavior:document.documentElement.dataset.motion==="off"||matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})
  }
  if(!available.length)return null
  return <><nav className={s.nav} aria-label="Разделы главной страницы">
    <div className={s.inner}>
      <span className={s.caption}>Разделы</span>
      <div className={s.links}>{available.map(c=><a key={c.id} href={"#"+c.id} aria-current={active===c.id?"location":undefined}>{c.label}</a>)}</div>
      <label className={s.select}><span className="sr-only">Перейти к разделу</span>
        <select value={active} onChange={e=>jump(e.target.value)}>{available.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select>
      </label>
    </div>
    <div className={s.progress} aria-hidden="true"><span style={{transform:"scaleX("+progress+")"}}/></div>
  </nav><DaniilMoment/></>
}
