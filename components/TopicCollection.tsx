"use client"

import { useState } from "react"
import type { TopicMaterial } from "@/lib/topics"
import SectionIcon, { type SectionIconKind } from "./SectionIcon"
import s from "./TopicCollection.module.css"

const kinds = ["Статья", "Книга", "Проповедь", "История", "Раздел"] as const
const labels = ["Статьи", "Книги", "Проповеди", "Истории", "Разделы"]
const icons: Record<TopicMaterial["kind"], SectionIconKind> = {
  Статья:"blog", Книга:"book", Проповедь:"ministry", История:"story", Раздел:"path",
}

export default function TopicCollection({items}:{items:TopicMaterial[]}) {
  const [kind,setKind]=useState<TopicMaterial["kind"]|"all">("all")
  const [layout,setLayout]=useState<"cards"|"list">("cards")
  const [preview,setPreview]=useState<string|null>(null)
  const filtered=kind==="all"?items:items.filter(i=>i.kind===kind)
  const featured=kind==="all"&&layout==="cards"?filtered[0]:undefined
  const rest=featured?filtered.slice(1):filtered
  const count=(k:TopicMaterial["kind"])=>items.filter(i=>i.kind===k).length
  function artwork(item:TopicMaterial) {
    return <span className={s.art} data-kind={item.kind} aria-hidden="true">
      <span className={s.rings}/><SectionIcon kind={icons[item.kind]}/>
    </span>
  }
  return <section className={s.collection} aria-labelledby="collection-title">
    <div className={s.heading}><div><p className={s.eyebrow}>Материалы по теме</p><h2 id="collection-title">Коллекция</h2></div>
      <div className={s.controls} role="group" aria-label="Вид коллекции">
        <button type="button" aria-pressed={layout==="cards"} onClick={()=>setLayout("cards")}>▦ Карточки</button>
        <button type="button" aria-pressed={layout==="list"} onClick={()=>setLayout("list")}>☰ Список</button>
      </div>
    </div>
    <div className={s.controls} role="group" aria-label="Формат материала">
      <button type="button" aria-pressed={kind==="all"} onClick={()=>{setKind("all");setPreview(null)}}>Все · {items.length}</button>
      {kinds.map((k,i)=>count(k)>0&&<button key={k} type="button" aria-pressed={kind===k}
        onClick={()=>{setKind(k);setPreview(null)}}>{labels[i]} · {count(k)}</button>)}
    </div>
    <p className="sr-only" role="status">Материалов найдено: {filtered.length}</p>
    {featured&&<article className={s.feature} data-kind={featured.kind}>
      {artwork(featured)}
      <div className={s.copy}><span className={s.tag}>В коллекции · {featured.kind}</span>
        <h3><a href={featured.href}>{featured.title}</a></h3>
        {featured.description&&<p>{featured.description}</p>}
        <a className="textlink" href={featured.href}>Открыть материал →</a>
      </div>
    </article>}
    <div className={layout==="cards"?s.grid:s.list}>
      {rest.map(i=><article key={i.href} className={s.card} data-kind={i.kind}>
        {artwork(i)}
        <div className={s.copy}><span className={s.tag}>{i.kind}</span>
          <h3><a href={i.href}>{i.title}</a></h3>
          {i.description&&<><button className={s.preview} type="button" aria-expanded={preview===i.href}
            onClick={()=>setPreview(preview===i.href?null:i.href)}>{preview===i.href?"Скрыть описание":"Описание"} {preview===i.href?"−":"+"}</button>
            {preview===i.href&&<p>{i.description}</p>}</>}
          <a className="textlink" href={i.href}>Открыть →</a>
        </div>
      </article>)}
    </div>
  </section>
}
