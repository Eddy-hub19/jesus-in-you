"use client"

import { useEffect, useRef, useState } from "react"
import { mdToHtml } from "@/lib/md"
import s from "./QuestionLibrary.module.css"
import CommunityThread from "./CommunityThread"
import type { Comment } from "@/lib/community"

type Entry={id:string;who:string;date:string;question:string;answer:string}
const normalize=(v:string)=>v.toLocaleLowerCase("ru").replace(/ё/g,"е").trim()
export default function QuestionLibrary({items,comments=[],available=false}:{items:Entry[];comments?:Comment[];available?:boolean}) {
  const prefix=available?"discussion-":"q-"
  const [query,setQuery]=useState(""),[expanded,setExpanded]=useState<string|null>(null),[status,setStatus]=useState("")
  const list=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    function hash(){
      const id=location.hash.match(new RegExp("^#"+prefix+"(\\d+)$"))?.[1]
      if(id&&items.some(x=>x.id===id)){setQuery("");setExpanded(id);requestAnimationFrame(()=>document.getElementById(prefix+id)?.scrollIntoView())}
    }
    hash();addEventListener("hashchange",hash);return ()=>removeEventListener("hashchange",hash)
  },[items,prefix])
  const words=normalize(query).split(/\s+/).filter(Boolean)
  const filtered=items.filter(i=>words.every(w=>normalize(i.question+" "+i.answer).includes(w)))
  async function share(id:string) {
    const url=new URL(location.href);url.hash=prefix+id
    try{await navigator.clipboard.writeText(url.href);setStatus("Ссылка на вопрос скопирована.")}catch{setStatus("Скопируйте адрес ссылки рядом с вопросом.")}
  }
  return <section className={s.root} aria-label="Библиотека вопросов">
    <label className={s.search}>Поиск по вопросам и ответам
      <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Например, молитва" maxLength={100}/>
    </label>
    <p role="status">{query.trim()?"Найдено: "+filtered.length: "Вопросов: "+items.length}</p>
    <div className={s.list} ref={list}>{filtered.map(i=><details key={i.id} id={prefix+i.id} open={expanded===i.id}
      onToggle={e=>{if(e.currentTarget.open&&expanded!==i.id)setExpanded(i.id);else if(!e.currentTarget.open&&expanded===i.id)setExpanded(null)}}>
      <summary><span className={s.marker} aria-hidden="true">?</span><span><strong>{i.question}</strong><small>{i.who} · {i.date}</small></span><span className={s.plus} aria-hidden="true">+</span></summary>
      <div className={s.answer}>{i.answer ? <><h3>Ответ Даниила</h3><div className="prose" dangerouslySetInnerHTML={{__html:mdToHtml(i.answer)}}/></> : <p>Вопрос открыт для обсуждения. Ответ Даниила ещё не опубликован.</p>}
        <div className="chips"><a className="textlink" href={"#"+prefix+i.id}>Ссылка на вопрос</a>
          <button type="button" className="chip" onClick={()=>void share(i.id)}>Копировать ссылку</button></div>
        {available&&<CommunityThread topic={{kind:"question",id:Number(i.id)}} comments={comments.filter(c=>c.topic_id===Number(i.id))}/>}
      </div>
    </details>)}</div>
    {!filtered.length&&<p>Ничего не найдено. Попробуйте другое слово.</p>}
    <p role="status">{status}</p>
  </section>
}
