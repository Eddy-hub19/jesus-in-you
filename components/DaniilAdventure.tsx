"use client"

import {useEffect,useRef,useState} from "react"
import {ADVENTURE_KEY,adventureRoutes,cleanAdventure,selectAdventure,markAdventureStop,resetAdventureRoute,nextAdventureStop,mascotPose,type AdventureState} from "./mascot-journey.mjs"
import s from "./DaniilGuide.module.css"

export default function DaniilAdventure(){
 const [open,setOpen]=useState(false),[state,setState]=useState<AdventureState>(()=>cleanAdventure(null)),[index,setIndex]=useState<number|null>(null)
 const [restored,setRestored]=useState(false)
 const details=useRef<HTMLDetailsElement>(null)
 useEffect(()=>{
  try{setState(cleanAdventure(JSON.parse(localStorage.getItem(ADVENTURE_KEY)||"null")))}catch{}
  setRestored(true)
  function show(){if(location.hash==="#daniil-adventure"){setOpen(true);requestAnimationFrame(()=>details.current?.scrollIntoView({block:"start",behavior:"auto"}))}}
  show();addEventListener("hashchange",show)
  return()=>removeEventListener("hashchange",show)
 },[])
 function save(value:AdventureState){setState(value);try{localStorage.setItem(ADVENTURE_KEY,JSON.stringify(value))}catch{}}
 function choose(id:string|null){save(selectAdventure(state,id));setIndex(null)}
 const route=adventureRoutes.find(r=>r.id===state.route)
 const next=route?nextAdventureStop(route,state.progress):-1
 const currentIndex=route?Math.max(0,Math.min(route.stops.length-1,index??next)):-1
 const complete=!!route&&next===-1&&index===null
 const current=route&&!complete?route.stops[currentIndex]:null
 const done=route?state.progress[route.id]||[]:[]
 function mark(){
  if(!route||!current)return
  const updated=markAdventureStop(state,route.id,current.id)
  save(updated);setIndex(null)
 }
 return <details ref={details} id="daniil-adventure" className={s.adventure} open={open} onToggle={e=>setOpen(e.currentTarget.open)} data-no-sound>
  <summary className={s.adventureSummary}><span><strong>Путешествия с Даниилом</strong><small>{restored&&route?"Продолжить: "+route.title:"Выбери свой маршрут по сайту"}</small></span><span className={s.adventureChevron} aria-hidden="true">⌄</span></summary>
  {open&&<div className={s.adventureBody}>
    {!route?<><p>Куда отправимся? Можно начать любой маршрут и продолжить позже — без регистрации.</p><div className={s.adventureRoutes}>{adventureRoutes.map(r=><button key={r.id} type="button" onClick={()=>choose(r.id)} className={s.adventureRoute}><img src={mascotPose(r.image)} alt="" width="58" height="58" decoding="async" loading="lazy"/><span><strong>{r.title}</strong><small>{r.description}</small><small>{(state.progress[r.id]||[]).length} из {r.stops.length} знакомых разделов</small></span><span aria-hidden="true">→</span></button>)}</div></>:<>
    <div className={s.adventureTop}><button type="button" className={s.guideChip} onClick={()=>choose(null)}>← Все маршруты</button><strong>{route.title}</strong></div>
    <div className={s.adventureProgress}><progress value={done.length} max={route.stops.length} aria-label="Знакомые разделы"/><span>{done.length}/{route.stops.length}</span></div>
    <div className={s.adventureStage} key={current?.id||"complete"} data-mood={current?.image??2}>
      <img src={mascotPose(current?.image??2)} alt="" width="136" height="136" loading="lazy" decoding="async"/>
      <div aria-live="polite">
       <small>{complete?"Маршрут завершён":"Остановка "+(currentIndex+1)+" из "+route.stops.length}</small>
       <h3>{complete?"Вот и познакомились!":current?.title}</h3>
       <p>{complete?"Спасибо, что прогулялся со мной! Выбери новый маршрут или возвращайся к знакомым разделам в любое время.":current?.text}</p>
       {current&&<a className={s.inviteLink} href={current.href}>{current.label} →</a>}
      </div>
    </div>
    {current?<><div className={s.adventureNav}>
      <button type="button" className={s.guideChip} disabled={currentIndex===0} onClick={()=>setIndex(currentIndex-1)}>← Назад</button>
      {done.includes(current.id)?<button type="button" className={s.guideChip} onClick={()=>setIndex(null)}>К следующему разделу</button>:<button type="button" className={s.adventurePrimary} onClick={mark}>Отметить знакомство ✓</button>}
      <button type="button" className={s.guideChip} disabled={currentIndex===route.stops.length-1} onClick={()=>setIndex(currentIndex+1)}>Дальше →</button>
    </div><div className={s.adventureStops}>{route.stops.map((item,i)=><button type="button" key={item.id} aria-current={i===currentIndex?"step":undefined} onClick={()=>setIndex(i)} aria-label={(done.includes(item.id)?"Знакомый раздел: ":"Остановка: ")+item.title} title={item.title}>{done.includes(item.id)?"✓":i+1}</button>)}</div></>:<div className={s.adventureNav}><button type="button" className={s.adventurePrimary} onClick={()=>choose(null)}>Выбрать другой маршрут</button><button type="button" className={s.guideChip} onClick={()=>{save(resetAdventureRoute(state,route.id));setIndex(null)}}>Пройти ещё раз</button></div>}
    </>}
    <small>Отметки сохраняются только в этом браузере. Это знакомство с разделами, а не оценка твоей духовной жизни.</small>
  </div>}
 </details>
}
