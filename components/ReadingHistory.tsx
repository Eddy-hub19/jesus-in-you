"use client"
import { useEffect, useState } from "react"
type Entry = {href:string; title:string}
const KEY="christinyou-recent-reading-v1", EVENT="reading-history-change"
function read():Entry[] {
  try {
    const data:unknown=JSON.parse(localStorage.getItem(KEY)||"[]")
    return Array.isArray(data)?data.filter((x):x is Entry=>!!x && typeof x.title==="string" && typeof x.href==="string" && /^\/(?!\/)[^\s\\]*$/.test(x.href)).slice(0,12):[]
  } catch{return []}
}
function write(items:Entry[]) {
  try {localStorage.setItem(KEY,JSON.stringify(items.slice(0,12)));window.dispatchEvent(new Event(EVENT))} catch {}
}
export function ReadingTracker({href,title}:Entry) {
  useEffect(()=>{write([{href,title:title.slice(0,180)},...read().filter(x=>x.href!==href)])},[href,title])
  return null
}
export function ReadingHistory({compact=false}:{compact?:boolean}) {
  const [items,setItems]=useState<Entry[]>([])
  useEffect(()=>{const update=()=>setItems(read());update();addEventListener("storage",update);addEventListener(EVENT,update);return ()=>{removeEventListener("storage",update);removeEventListener(EVENT,update)}},[])
  if(compact && !items.length)return null
  return <section><h2>{compact?"Продолжить чтение":"Недавно открыто"}</h2>
    {items.length?<><ul className="hub-list">{items.slice(0,compact?3:12).map(i=><li key={i.href}><a className="textlink" href={i.href}>{i.title} →</a></li>)}</ul>
      {!compact&&<button className="chip" onClick={()=>write([])}>Очистить историю</button>}</>:<p>Здесь появятся материалы, которые вы откроете.</p>}
  </section>
}
