"use client"

import { useEffect, useState } from "react"
import { topics } from "@/lib/topics"
import IntentLink from "./IntentLink"
import s from "./PersonalShelf.module.css"

const KEY="christinyou-personal-shelf-v1"
type Group={slug:string;title:string;items:{title:string;href:string;kind:string}[]}
function read():string[] {
  try {
    const data:unknown=JSON.parse(localStorage.getItem(KEY)||"[]")
    return Array.isArray(data)?data.filter((v):v is string=>typeof v==="string"&&topics.some(t=>t.slug===v)).slice(0,4):[]
  }catch{return []}
}
export default function PersonalShelf({compact=false}:{compact?:boolean}) {
  const [selected,setSelected]=useState<string[]>([]),[groups,setGroups]=useState<Group[]>([]),[status,setStatus]=useState("")
  const [ready,setReady]=useState(false)
  useEffect(()=>{const update=()=>setSelected(read());update();setReady(true);addEventListener("storage",update);return ()=>removeEventListener("storage",update)},[])
  useEffect(()=>{
    if(!selected.length){setGroups([]);return}
    const controller=new AbortController()
    setStatus("Загружаем подборки…");setGroups([])
    fetch("/api/personalized?topics="+encodeURIComponent(selected.join(",")),{signal:controller.signal})
      .then(r=>{if(!r.ok)throw new Error();return r.json()})
      .then(data=>{setGroups(Array.isArray(data.groups)?data.groups:[]);setStatus("")})
      .catch(()=>{if(!controller.signal.aborted)setStatus("Не удалось загрузить подборки.")})
    return ()=>controller.abort()
  },[selected])
  function save(next:string[]) {
    try{localStorage.setItem(KEY,JSON.stringify(next));setSelected(next);setStatus("")}
    catch{setStatus("Не удалось сохранить выбор в браузере.")}
  }
  function toggle(slug:string) {
    if(selected.includes(slug))save(selected.filter(x=>x!==slug))
    else if(selected.length<4)save([...selected,slug])
    else setStatus("Можно выбрать до четырёх тем.")
  }
  if(!ready || (compact&&!selected.length))return null
  return <section className={s.section} aria-labelledby={compact?"personal-home-title":"personal-title"}>
    <p className="label">По вашему выбору</p><h2 id={compact?"personal-home-title":"personal-title"}>Мои подборки</h2>
    <p>Выберите до четырёх тем. Порядок подборок зависит от вашего выбора, который хранится в этом браузере.</p>
    {compact ? <p><a className="textlink" href="/saved">Настроить подборки →</a></p> : <div className={s.choices}>{topics.map(t=><button type="button" key={t.slug} aria-pressed={selected.includes(t.slug)} onClick={()=>toggle(t.slug)}>{t.title}</button>)}</div>}
    {!compact&&selected.length>1&&<div className={s.order} aria-label="Порядок подборок">
      {selected.map((slug,i)=><div key={slug}><span>{topics.find(t=>t.slug===slug)?.title}</span>
        <button type="button" disabled={i===0} aria-label="Переместить выше" onClick={()=>{const n=[...selected];[n[i-1],n[i]]=[n[i],n[i-1]];save(n)}}>↑</button></div>)}
    </div>}
    {!compact&&selected.length>0&&<button type="button" className="chip" onClick={()=>save([])}>Очистить выбор</button>}
    <p role="status">{status}</p>
    {groups.map(g=><section className={s.group} key={g.slug}><h3><a href={"/topics/"+g.slug}>{g.title}</a></h3>
      {g.items.length?<ul>{g.items.slice(0,compact?2:4).map(i=><li key={i.href}><small>{i.kind}</small><IntentLink href={i.href}>{i.title} →</IntentLink></li>)}</ul>:<p>Материалов пока нет.</p>}
    </section>)}
  </section>
}
