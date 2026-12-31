"use client"

import {useEffect,useState} from "react"
import {RoundArt,blogArt} from "@/components/CardArt"

type Entry={id:string;title:string;category:string;paragraphs:string[]}
export default function PersonalTestimonyLibrary({entries}:{entries:Entry[]}){
 const [category,setCategory]=useState("Все истории")
 const [expanded,setExpanded]=useState<string[]>([])
 const categories=["Все истории",...new Set(entries.map(entry=>entry.category))]
 const visible=category==="Все истории"?entries:entries.filter(entry=>entry.category===category)
 useEffect(()=>{
  let frame=0
  function reveal(){const id=location.hash.slice(1);if(!entries.some(entry=>entry.id===id))return;setCategory("Все истории");setExpanded(prev=>prev.includes(id)?prev:[...prev,id]);frame=requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:"start"}))}
  reveal();addEventListener("hashchange",reveal);return()=>{removeEventListener("hashchange",reveal);cancelAnimationFrame(frame)}
 },[entries])
 return <>
  <div role="group" aria-label="Фильтр свидетельств" style={{display:"flex",flexWrap:"wrap",gap:8,margin:"18px 0 22px"}}>{categories.map(item=><button key={item} type="button" className={category===item?"chip chip--sage":"chip"} aria-pressed={category===item} onClick={()=>setCategory(item)}>{item}</button>)}</div>
  <div style={{display:"grid",gap:14}}>{visible.map(({id,title,category,paragraphs})=><article id={id} key={id} className="story__card story__card--sage" style={{padding:"clamp(15px,4vw,24px)",minWidth:0,maxWidth:"100%",overflowWrap:"anywhere",scrollMarginTop:100}}>
   <div style={{display:"grid",gridTemplateColumns:"48px minmax(0,1fr)",alignItems:"center",gap:14}}><RoundArt kind={blogArt(title)} size={48}/><div><small>{category}</small><h2 style={{minWidth:0,margin:0}}>{title}</h2></div></div>
   <button type="button" className="btn btn--outline" aria-expanded={expanded.includes(id)} aria-controls={id+"-text"} onClick={()=>setExpanded(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id])} style={{marginTop:12}}>{expanded.includes(id)?"Свернуть свидетельство":"Читать свидетельство →"}</button>
   <div id={id+"-text"} hidden={!expanded.includes(id)} className="prose" style={{lineHeight:1.75,marginTop:14}}>{paragraphs.map(p=><p key={p}>{p}</p>)}</div>
  </article>)}</div>
 </>
}
