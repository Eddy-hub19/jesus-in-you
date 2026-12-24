"use client"
import { useEffect, useRef, useState, type ClipboardEvent, type ReactNode } from "react"
import { defaultReadingSettings, parseReadingSettings, readingFraction, readingScrollTarget, type ReadingSettings } from "@/lib/reading-position"
import s from "./ReadingExperience.module.css"

const SETTINGS="christinyou-reading-settings-v1"
const POSITIONS="christinyou-reading-positions-v1"
type Position={fraction:number; updated:number}
function readPositions():Record<string,Position> {
  try {
    const raw:unknown=JSON.parse(localStorage.getItem(POSITIONS)||"{}")
    if(!raw||typeof raw!=="object"||Array.isArray(raw))return {}
    return Object.fromEntries(Object.entries(raw).filter(([key,v])=>/^\/(blog|read|media\/item)\/[a-zA-Z0-9_/-]+$/.test(key)&&v&&Number.isFinite(v.fraction)&&v.fraction>=0&&v.fraction<=1&&Number.isFinite(v.updated)).sort((a,b)=>b[1].updated-a[1].updated).slice(0,50))
  } catch{return {}}
}
function savePosition(href:string,position:Position|null) {
  try {
    const all=readPositions()
    if(position)all[href]=position
    else delete all[href]
    localStorage.setItem(POSITIONS,JSON.stringify(Object.fromEntries(Object.entries(all).sort((a,b)=>b[1].updated-a[1].updated).slice(0,50))))
  } catch {}
}
export default function ReadingExperience({href,children,showProgress=true}:{href:string;children:ReactNode;showProgress?:boolean}) {
  const content=useRef<HTMLDivElement>(null)
  const [settings,setSettings]=useState<ReadingSettings>(defaultReadingSettings)
  const [ready,setReady]=useState(false)
  const [resume,setResume]=useState<number|null>(null)
  const [headings,setHeadings]=useState<{id:string;title:string;level:number}[]>([])
  const [message,setMessage]=useState("")
  const [percent,setPercent]=useState(0)
  const [readingVisible,setReadingVisible]=useState(false)
  const [activeHeading,setActiveHeading]=useState("")
  const [copyMessage,setCopyMessage]=useState("")
  useEffect(()=>{
    try {setSettings(parseReadingSettings(JSON.parse(localStorage.getItem(SETTINGS)||"{}")))}catch{}
    const pos=readPositions()[href]
    setResume(pos&&pos.fraction>.04&&pos.fraction<.98?pos.fraction:null)
    const nodes=Array.from(content.current?.querySelectorAll<HTMLElement>("h2,h3")||[])
    const used=new Set(Array.from(document.querySelectorAll("[id]")).map(el=>el.id))
    const links=nodes.map((el,i)=>{
      if(!el.id){let id="reading-heading-"+(i+1);while(used.has(id))id+="-";el.id=id;used.add(id)}
      return {id:el.id,title:el.textContent?.trim()||"Раздел "+(i+1),level:Number(el.tagName.slice(1))}
    })
    setHeadings(links);setReady(true)
  },[href])
  useEffect(()=>{
    if(!ready)return
    let timer:ReturnType<typeof setTimeout>|undefined
    const save=()=>{
      const el=content.current;if(!el)return
      const rect=el.getBoundingClientRect()
      const fraction=readingFraction(rect.top,rect.height,window.innerHeight)
      setPercent(Math.round(fraction*100))
      setReadingVisible(rect.top<window.innerHeight&&rect.bottom>100)
      const current=Array.from(el.querySelectorAll<HTMLElement>("h2[id],h3[id]"))
        .filter(h=>h.getBoundingClientRect().top<=110).at(-1)
      setActiveHeading(current?.id||"")
      if(fraction>0)savePosition(href,{fraction,updated:Date.now()})
    }
    const onScroll=()=>{if(timer)return;timer=setTimeout(()=>{timer=undefined;save()},400)}
    const onLeave=()=>{if(timer)clearTimeout(timer);save()}
    window.addEventListener("scroll",onScroll,{passive:true})
    window.addEventListener("pagehide",onLeave)
    save()
    return ()=>{window.removeEventListener("scroll",onScroll);window.removeEventListener("pagehide",onLeave);if(timer)clearTimeout(timer)}
  },[ready,href])
  function change(next:ReadingSettings) {
    setSettings(next)
    try{localStorage.setItem(SETTINGS,JSON.stringify(next))}catch{}
  }
  function continueReading(){
    const el=content.current
    if(el&&resume!==null){
      const rect=el.getBoundingClientRect()
      const top=readingScrollTarget(rect.top+window.scrollY,rect.height,window.innerHeight,resume)
      window.scrollTo({top,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"?"instant":"smooth"})
    }
    setResume(null)
  }
  function copyWithSource(event: ClipboardEvent<HTMLDivElement>) {
    const selection = window.getSelection()
    const text = selection?.toString().trim()
    const anchor = selection?.anchorNode
    if (!text || !anchor || !content.current?.contains(anchor)) return
    const source = new URL(href, window.location.origin).href
    event.clipboardData.setData("text/plain", `${text}\n\nИсточник: ${document.title} — ${source}`)
    event.preventDefault()
    setCopyMessage("Текст скопирован вместе со ссылкой на источник.")
    window.setTimeout(() => setCopyMessage(""), 3500)
  }
  return <div className={s.experience}>
    {showProgress&&readingVisible&&percent>0&&<div className={s.progressTrack} aria-hidden="true"><span style={{width:percent+"%"}}/></div>}
    <details className={s.tools}>
      <summary>Настроить чтение <span aria-hidden="true">⌄</span></summary>
      <div className={s.controls}>
        <fieldset><legend>Размер текста</legend>{([["normal","Обычный"],["large","Крупный"],["extra","Очень крупный"]] as const).map(([v,label])=><button type="button" key={v} aria-pressed={settings.size===v} onClick={()=>change({...settings,size:v})}>{label}</button>)}</fieldset>
        <fieldset><legend>Шрифт</legend>{([["sans","Без засечек"],["serif","С засечками"]] as const).map(([v,label])=><button type="button" key={v} aria-pressed={settings.font===v} onClick={()=>change({...settings,font:v})}>{label}</button>)}</fieldset>
        <fieldset><legend>Интервал</legend>{([["normal","Обычный"],["wide","Свободный"]] as const).map(([v,label])=><button type="button" key={v} aria-pressed={settings.spacing===v} onClick={()=>change({...settings,spacing:v})}>{label}</button>)}</fieldset>
        <button type="button" onClick={()=>change(defaultReadingSettings)}>Сбросить настройки</button>
      </div>
    </details>
    {resume!==null&&<aside className={s.resume} aria-label="Продолжить чтение">
      <span>Вы остановились примерно на {Math.round(resume*100)}%.</span>
      <button type="button" onClick={continueReading}>Продолжить</button>
      <button type="button" onClick={()=>{setResume(null);setMessage("Начинаем с начала")}}>С начала</button>
    </aside>}
    {headings.length>1&&<details className={s.tools}>
      <summary>Содержание · {percent}% <span aria-hidden="true">⌄</span></summary>
      <nav aria-label="Разделы текста"><ol className={s.contents}>{headings.map(h=><li key={h.id} data-level={h.level}><a href={"#"+h.id} aria-current={activeHeading===h.id?"location":undefined}>{h.title}</a></li>)}</ol></nav>
    </details>}
    <span role="status" className="sr-only">{message} {copyMessage}</span>
    <div ref={content} onCopy={copyWithSource} className={s.content} data-size={settings.size} data-spacing={settings.spacing} data-font={settings.font}>{children}</div>
  </div>
}
