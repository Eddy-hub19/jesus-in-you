"use client"
import {useEffect,useState} from "react"
import {usePathname,useSearchParams} from "next/navigation"
import {ADVENTURE_URL,getAdventureRoute,matchAdventureStop,markAdventureStop,nextAdventureStop,mascotPose} from "./mascot-journey.mjs"
import {useAdventure} from "./useAdventure"
import s from "./AdventureCheckpoint.module.css"

// Only appears on a destination explicitly included in the visitor's active
// local route. No automatic marking and no overlays on private/management pages.
export default function AdventureCheckpoint({compact=false,onNavigate}:{compact?:boolean;onNavigate?:()=>void}){
 const pathname=usePathname(),params=useSearchParams(),search=params.toString()
 const [hash,setHash]=useState("")
 const {state,ready,save}=useAdventure()
 useEffect(()=>{const read=()=>setHash(location.hash);read();addEventListener("hashchange",read);return()=>removeEventListener("hashchange",read)},[pathname,search])
 const route=getAdventureRoute(state),stop=matchAdventureStop(route,pathname+(search?"?"+search:"")+hash)
 if(!ready||!route||!stop||pathname.startsWith("/admin")||pathname.startsWith("/api")||(pathname==="/media"&&params.get("manage")==="1"))return null
 const progress=state.progress[route.id]||[],done=progress.includes(stop.id),nextIndex=nextAdventureStop(route,state.progress),next=nextIndex>=0?route.stops[nextIndex]:null
 const order=route.stops.findIndex(s=>s.id===stop.id)+1
 function mark(){if(route&&stop&&!done)save(markAdventureStop(state,route.id,stop.id))}
 return <aside className={s.wrap} data-compact={compact} data-adventure-checkpoint={compact?undefined:"true"} aria-label={compact?"Текущая остановка маршрута":"Путешествие с Даниилом: текущая остановка"} data-no-sound>
  <div className={s.inner}><img src={mascotPose(done?6:stop.image)} alt="" width="56" height="56" loading="lazy"/><div className={s.copy}>
   <small>{route.title} · остановка {order}/{route.stops.length}</small><strong>{done?(next?"Отметка сохранена!":"Путешествие завершено!"):stop.title}</strong>
   <p role="status">{done?(next?"Дальше: "+next.label:"Ты познакомился со всеми выбранными разделами."):"Когда познакомишься с разделом, отметь его. Я покажу следующий шаг."}</p>
   <div className={s.progress}><progress value={progress.length} max={route.stops.length} aria-label="Прогресс путешествия"/><span>{progress.length}/{route.stops.length}</span></div>
  </div><div className={s.actions}>
   {!done?<button type="button" className={s.primary} onClick={mark}>Отметить знакомство ✓</button>:next?<a className={s.primary} href={next.href} onClick={onNavigate}>Следующая остановка →</a>:<a className={s.primary} href={ADVENTURE_URL} onClick={onNavigate}>Итог путешествия →</a>}
   <a className={s.secondary} href={ADVENTURE_URL} onClick={onNavigate}>К маршруту →</a>
  </div></div>
 </aside>
}
