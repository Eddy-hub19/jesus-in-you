"use client"
import {useEffect,useState} from "react"
import {getGuideRecordings,type GuideRecording as Recording} from "./guide-recordings"

export default function GuideRecording({category,video=false}:{category:string;video?:boolean}){
 const [item,setItem]=useState<Recording|null>(null),[loaded,setLoaded]=useState(false),[expanded,setExpanded]=useState(false)
 useEffect(()=>{setLoaded(false);setItem(null);if(!expanded)return;let active=true;getGuideRecordings(category).then(items=>{if(active){setItem(items[0]??null);setLoaded(true)}}).catch(()=>{if(active)setLoaded(true)});return()=>{active=false}},[category,expanded])
 return <div style={{marginTop:12,padding:12,border:"1px solid var(--line)",borderRadius:16,background:"var(--card)",color:"var(--ink)",minWidth:0,maxWidth:"100%",boxSizing:"border-box"}}>
   <button type="button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)} style={{width:"100%",textAlign:"left",border:0,padding:0,background:"transparent",color:"var(--ink)",font:"650 .9rem/1.5 var(--font)",cursor:"pointer"}}>{video?"▶ Видео-знакомство с Даниилом":"♫ Голосовая подсказка Даниила"} {expanded?"−":"+"}</button>
   {expanded&&<div style={{marginTop:8,overflowWrap:"anywhere"}}>{!loaded?<small role="status">Проверяем наличие записи…</small>:!item?<p style={{margin:0,fontSize:".85rem"}}>Запись пока готовится. А пока можно продолжить знакомство в текстовом формате.</p>:<><strong style={{display:"block",marginBottom:8}}>{item.title}</strong>{item.kind==="audio"?<audio controls preload="none" src={item.url} style={{width:"100%",maxWidth:"100%"}}/>:item.uploaded?<video controls playsInline preload="none" src={item.url} poster="/academy/mentor-0.webp" style={{width:"100%",maxHeight:"48vh",background:"#1c2026",borderRadius:12}}/>:<a className="textlink" href={"/media/item/"+item.id}>Смотреть видеоприветствие →</a>}{item.description&&<p style={{fontSize:".85rem",margin:"8px 0 0",whiteSpace:"pre-wrap"}}>{item.description}</p>}</>}</div>}
 </div>
}
