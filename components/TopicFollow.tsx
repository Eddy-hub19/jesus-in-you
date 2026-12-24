"use client"
import { useEffect, useState } from "react"
type Follow = {slug:string; since:string}
const KEY = "christinyou-followed-topics-v1"
function read(): Follow[] {
  try {
    const data:unknown = JSON.parse(localStorage.getItem(KEY)||"[]")
    return Array.isArray(data) ? data.filter((x):x is Follow=>!!x && typeof x.slug==="string" && /^[a-z-]+$/.test(x.slug) && typeof x.since==="string" && !Number.isNaN(Date.parse(x.since))).slice(0,100) : []
  } catch { return [] }
}
function write(items:Follow[]) {
  try {localStorage.setItem(KEY,JSON.stringify(items)); window.dispatchEvent(new Event("topic-follows-change")); return true} catch {return false}
}
function useFollows() {
  const [items,setItems]=useState<Follow[]>([])
  useEffect(()=>{const update=()=>setItems(read()); update(); addEventListener("storage",update); addEventListener("topic-follows-change",update); return ()=>{removeEventListener("storage",update);removeEventListener("topic-follows-change",update)}},[])
  return items
}
export function TopicFollow({slug}:{slug:string}) {
  const follows=useFollows(), active=follows.some(x=>x.slug===slug)
  const [error,setError]=useState("")
  return <div><button className="chip chip--sage" aria-pressed={active} onClick={()=>{const current=read(); setError(write(active?current.filter(x=>x.slug!==slug):[{slug,since:new Date().toISOString()},...current])?"":"Не удалось сохранить подписку")}}>{active?"Вы подписаны · отменить":"Подписаться на тему"}</button>
    <small style={{display:"block",marginTop:6}}>Подписка хранится в этом браузере, без писем.</small><span role="status">{error}</span>
    <p><a className="textlink" href={"/feed.xml?topic="+slug} target="_blank" rel="noopener noreferrer">RSS этой темы ↗</a> · <a className="textlink" href="/feeds">Все RSS-подписки</a></p></div>
}
export type FollowFeed = {slug:string; title:string; items:{href:string; title:string; date:string}[]}
export function FollowedTopics({feed}:{feed:FollowFeed[]}) {
  const follows=useFollows()
  const known=follows.flatMap(f=>{const t=feed.find(t=>t.slug===f.slug);return t?[{...t,since:f.since}]:[]})
  return known.length ? <div>{known.map(t=><section key={t.slug} style={{marginBottom:20}}>
    <h3><a className="textlink" href={"/topics/"+t.slug}>{t.title}</a></h3>
    {t.items.some(i=>Date.parse(i.date)>Date.parse(t.since)) ? <ul className="hub-list">{t.items.filter(i=>Date.parse(i.date)>Date.parse(t.since)).slice(0,10).map(i=><li key={i.href}><a className="textlink" href={i.href}>{i.title}</a></li>)}</ul> : <p>Новых датированных материалов с момента подписки пока нет.</p>}
    <button className="chip" onClick={()=>write(read().filter(f=>f.slug!==t.slug))}>Отписаться</button>
  </section>)}</div> : <p>Подпишитесь на тему в карте тем, чтобы видеть здесь новые материалы.</p>
}
