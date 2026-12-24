"use client"
import { useState, type CSSProperties } from "react"
import { topics, topicConnections, relatedTopics, normalizeTopicText } from "@/lib/topics"
import s from "./Discovery.module.css"
const positions:Record<string,[number,number]> = {
  grace:[50,12],prayer:[18,30],identity:[50,36],faith:[82,29],
  spirit:[18,54],healing:[50,61],forgiveness:[82,53],ministry:[18,83],
  fear:[82,76],rejection:[64,90],sorrow:[38,88],
}
export default function TopicMap() {
  const [selected,setSelected] = useState(topics[0].slug)
  const [view,setView] = useState<"map"|"cards">("map")
  const [filter,setFilter] = useState<"all"|"theme"|"situation">("all")
  const [query,setQuery] = useState("")
  const topic = topics.find(t=>t.slug===selected)!
  const words=normalizeTopicText(query).split(/\s+/).filter(Boolean)
  const visible=topics.filter(t=>(filter==="all"||(filter==="situation")===!!t.situation) &&
    words.every(w=>normalizeTopicText([t.title,t.description,...t.words].join(" ")).includes(w)))
  return <>
    <div className={s.mapTools}>
      <label>Найти тему<input type="search" value={query} maxLength={100} placeholder="Например, молитва"
        onChange={e=>{setQuery(e.target.value);setView("cards")}}/></label>
      <div className={s.toolButtons} role="group" aria-label="Вид тем">
        <button type="button" aria-pressed={view==="map"} onClick={()=>{setView("map");setFilter("all");setQuery("")}}>Карта</button>
        <button type="button" aria-pressed={view==="cards"} onClick={()=>setView("cards")}>Карточки</button>
      </div>
      {view==="cards"&&<div className={s.toolButtons} role="group" aria-label="Тип темы">
        {([["all","Все"],["theme","Темы"],["situation","Ситуации"]] as const).map(([v,label])=>
          <button type="button" key={v} aria-pressed={filter===v} onClick={()=>setFilter(v)}>{label}</button>)}
      </div>}
    </div>
    {view==="map" ? <div className={s.map} aria-label="Выберите тему">
      <svg className={s.connections} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {topicConnections.map(([a,b])=><line key={a+b} x1={positions[a][0]} y1={positions[a][1]} x2={positions[b][0]} y2={positions[b][1]} className={a===selected||b===selected?s.connected:undefined}/>)}
      </svg>
      {topics.map(t=><button type="button" key={t.slug} aria-pressed={selected===t.slug} onClick={()=>setSelected(t.slug)}
        style={{"--x":positions[t.slug][0]+"%","--y":positions[t.slug][1]+"%"} as CSSProperties}
        className={s.node+" "+s[t.color]}><span>{t.situation?"Жизненная ситуация":"Тема"}</span>{t.title}</button>)}
    </div> : <div>
      <p role="status">Найдено тем и ситуаций · {visible.length}</p>
      <div className={s.topicCards}>
        {visible.map(t=><button type="button" key={t.slug} className={s.topicCard+" "+s[t.color]} aria-pressed={selected===t.slug}
          onClick={()=>setSelected(t.slug)}>
          <span>{t.situation?"Жизненная ситуация":"Тема"}</span><strong>{t.title}</strong><small>{t.description}</small>
        </button>)}
      </div>
      {!visible.length&&<p>Попробуйте другое слово или выберите «Все».</p>}
    </div>}
    <section className={s.detail} aria-live="polite">
      <h2>{topic.title}</h2><p>{topic.description}</p>
      <a className="chip chip--sage" href={"/topics/"+topic.slug}>Открыть коллекцию →</a>
      <p>Связанные темы</p>
      <div className={s.nav}>{relatedTopics(selected).map(t=><button key={t.slug} className="chip" onClick={()=>setSelected(t.slug)}>{t.title}</button>)}</div>
    </section>
  </>
}
