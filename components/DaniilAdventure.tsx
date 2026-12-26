"use client"

import {useEffect,useRef,useState} from "react"
import {adventureRoutes,adventureCatalog,getAdventureRoute,selectAdventure,markAdventureStop,resetAdventureRoute,nextAdventureStop,mascotPose,recommendAdventure,personalDraft,togglePersonal,savePersonal,PERSONAL_ROUTE_ID,MAX_PERSONAL_STOPS} from "./mascot-journey.mjs"
import {COMPANION_KEY,COMPANION_EVENT,cleanCompanion,companionMood,type Companion} from "./mascot-daily.mjs"
import {useAdventure} from "./useAdventure"
import {expressionForProgress} from "./mascot-expressions.mjs"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import s from "./DaniilGuide.module.css"

export default function DaniilAdventure(){
 const [open,setOpen]=useState(false),[index,setIndex]=useState<number|null>(null),[showList,setShowList]=useState(false)
 const {state,ready,save}=useAdventure()
 const [companion,setCompanion]=useState<Companion>(()=>cleanCompanion(null))
 const [choice,setChoice]=useState<string|null>(null),[draft,setDraft]=useState<string[]|null>(null),[speaking,setSpeaking]=useState(false),[reaction,setReaction]=useState("")
 const details=useRef<HTMLDetailsElement>(null)
 useEffect(()=>{
  function readPrefs(){try{setCompanion(cleanCompanion(JSON.parse(localStorage.getItem(COMPANION_KEY)||"null")))}catch{}}
  function show(){if(location.hash==="#daniil-adventure"){setOpen(true);requestAnimationFrame(()=>details.current?.scrollIntoView({block:"start",behavior:"auto"}))}}
  readPrefs();show();addEventListener("hashchange",show);addEventListener(COMPANION_EVENT,readPrefs);addEventListener("storage",readPrefs)
  return()=>{removeEventListener("hashchange",show);removeEventListener(COMPANION_EVENT,readPrefs);removeEventListener("storage",readPrefs)}
 },[])
 const route=getAdventureRoute(state),mood=companionMood(companion),recommended=recommendAdventure(companion.interest)
 const selected=choice||recommended,personal=selected===PERSONAL_ROUTE_ID,stops=draft??personalDraft(state,companion.interest)
 const previewState=personal&&stops.length?savePersonal(state,stops):state
 const preview=personal?(stops.length?getAdventureRoute(previewState,PERSONAL_ROUTE_ID):null):getAdventureRoute(state,selected)
 const previewDone=preview?previewState.progress[preview.id]||[]:[]
 const previewNext=preview?nextAdventureStop(preview,previewState.progress):-1
 const previewStop=preview&&previewNext>=0?preview.stops[previewNext]:null
 const next=route?nextAdventureStop(route,state.progress):-1
 const currentIndex=route?Math.max(0,Math.min(route.stops.length-1,index??next)):-1
 const complete=!!route&&next===-1&&index===null
 const current=route&&!complete?route.stops[currentIndex]:null
 const done=route?state.progress[route.id]||[]:[]
 const listing=!route||showList
 function browse(){setChoice(route?.id||recommended);setDraft(null);setShowList(true);setReaction("")}
 function start(){if(!preview)return;save(personal?savePersonal(state,stops):selectAdventure(state,selected));setShowList(false);setIndex(null);setReaction("");setSpeaking(false)}
 function pause(){save(selectAdventure(state,null));setIndex(null);setShowList(false);setReaction("")}
 function mark(){
  if(!route||!current)return
  const updated=markAdventureStop(state,route.id,current.id)
  save(updated);setIndex(null);setReaction(nextAdventureStop(route,updated.progress)===-1?"Здорово, путешествие завершено!":mood.id==="calm"?"Хороший шаг. Продолжим в своём темпе.":mood.id==="energetic"?"Отлично! Вперёд к следующей остановке!":"Здорово! Идём дальше вместе.")
 }
 function moveStop(at:number,delta:number){const to=at+delta;if(to<0||to>=stops.length)return;const updated=[...stops];[updated[at],updated[to]]=[updated[to],updated[at]];setDraft(updated)}
 const message=complete?"Спасибо, что прогулялся со мной! Выбери новый маршрут или возвращайся к знакомым разделам в любое время.":current?.text||""
 return <details ref={details} id="daniil-adventure" className={s.adventure} open={open} onToggle={e=>setOpen(e.currentTarget.open)} data-no-sound>
  <summary className={s.adventureSummary}><span><strong>Путешествия с Даниилом</strong><small>{ready&&route?(next===-1?"Завершено: ":"Продолжить: ")+route.title:"Выбери или составь свой маршрут по сайту"}</small></span><span className={s.adventureChevron} aria-hidden="true">⌄</span></summary>
  {open&&ready&&<div className={s.adventureBody}>
    {listing?<>
     <div className={s.adventureTop}><strong>Куда отправимся?</strong>{route&&<button type="button" className={s.guideChip} onClick={()=>setShowList(false)}>Вернуться к текущему маршруту</button>}</div>
     <p className={s.routeIntro}>Выбирай направление — сразу покажу остановки. {companion.interest?"Рекомендация учитывает твой выбранный интерес.":"Можно пройти готовый маршрут или собрать собственный."}</p>
     <div className={s.adventureRoutes}>{adventureRoutes.map(r=><button key={r.id} type="button" aria-pressed={selected===r.id} onClick={()=>setChoice(r.id)} className={s.adventureRoute}><img src={mascotPose(r.image)} alt="" width="58" height="58" decoding="async" loading="lazy"/><span><strong>{r.title}</strong><small>{r.description}</small><small>{r.id===recommended?"Рекомендую · ":""}{(state.progress[r.id]||[]).length} из {r.stops.length}</small>{selected===r.id&&<small>Следующая остановка: {r.stops.find(item=>!(state.progress[r.id]||[]).includes(item.id))?.label||"Все разделы знакомы"}</small>}</span><span aria-hidden="true">{selected===r.id?"✓":"→"}</span></button>)}</div>
     <button type="button" className={s.adventureRoute+" "+s.personalRoute} aria-pressed={personal} onClick={()=>setChoice(PERSONAL_ROUTE_ID)}><img src={mascotPose(5)} alt="" width="58" height="58" loading="lazy"/><span><strong>Составить свой маршрут</strong><small>Выбери до {MAX_PERSONAL_STOPS} интересных тебе разделов и их порядок.</small></span><span aria-hidden="true">{personal?"✓":"→"}</span></button>
     {personal&&<div className={s.personalBuilder}><p className={s.routeIntro}><strong>Выбрано {stops.length}/{MAX_PERSONAL_STOPS}</strong> · Нажми нужные места. Повторное нажатие убирает остановку.</p><button type="button" className={s.guideChip} disabled={!stops.length} onClick={()=>setDraft([])}>Очистить выбор</button><div className={s.personalChoices}>{adventureCatalog.map(item=><button key={item.id} type="button" className={s.guideChip} aria-pressed={stops.includes(item.id)} disabled={!stops.includes(item.id)&&stops.length>=MAX_PERSONAL_STOPS} onClick={()=>setDraft(togglePersonal(stops,item.id))}>{item.label}</button>)}</div></div>}
     <section className={s.routePreview} aria-label="Предпросмотр маршрута">
      <div className={s.routePreviewTitle}><span>Твой маршрут</span><strong aria-live="polite">{preview?.title||"Выбери хотя бы одну остановку"}</strong></div>
      {preview&&<><div className={s.adventureStage} key={"preview-"+preview.id+"-"+(previewStop?.id||"done")} data-mood={previewStop?.image??6}><img src={mascotPose(previewStop?.image??6)} alt="" width="136" height="136" loading="lazy"/><div><small>{previewDone.length}/{preview.stops.length} знакомых разделов</small><h3>{previewStop?.title||"Все остановки знакомы!"}</h3><p>{previewStop?.text||"Можно вернуться к маршруту или выбрать новый."}</p></div></div>
       <ol className={s.routeTimeline}>{preview.stops.map((item,i)=><li key={item.id}><span className={s.routeDot} aria-label={previewDone.includes(item.id)?"Знакомый раздел":"Остановка "+(i+1)}>{previewDone.includes(item.id)?"✓":i+1}</span><span><strong>{item.label}</strong><small>{item.text}</small></span>{personal&&<div className={s.routeOrder}><button type="button" aria-label={"Переместить "+item.label+" вверх"} disabled={i===0} onClick={()=>moveStop(i,-1)}>↑</button><button type="button" aria-label={"Переместить "+item.label+" вниз"} disabled={i===stops.length-1} onClick={()=>moveStop(i,1)}>↓</button></div>}</li>)}</ol>
      </>}
      <button type="button" className={s.adventurePrimary} disabled={!preview} onClick={start}>{previewDone.length?"Продолжить путешествие":"Начать путешествие"} →</button><small>Маршрут короткий; на каждой остановке оставайся столько, сколько захочешь.</small>
     </section>
    </>:<>
    <div className={s.adventureTop}><button type="button" className={s.guideChip} onClick={browse}>← Все маршруты</button><strong>{route.title}</strong><button type="button" className={s.guideChip} onClick={pause}>Приостановить</button></div>
    <div className={s.adventureProgress}><progress value={done.length} max={route.stops.length} aria-label="Знакомые разделы"/><span>{done.length}/{route.stops.length}</span></div>
    {reaction&&<p className={s.routeReaction} role="status">{reaction}</p>}
    <div className={s.adventureStage} key={"active-"+(current?.id||"complete")} data-mood={current?.image??6}>
      <LivingDaniil fallback={mascotPose(current?.image??6)} waveOnView={false} speaking={speaking} gesture={reaction?expressionForProgress(complete):undefined}/>
      <div aria-live="polite">
       <small>{complete?"Маршрут завершён":"Остановка "+(currentIndex+1)+" из "+route.stops.length}</small>
       <h3>{complete?"Вот и познакомились!":current?.title}</h3>
       <p>{message}</p>
       {current&&<a className={s.inviteLink} href={current.href}>{current.label} →</a>}
      </div>
    </div>
    <GuideVoice text={message} styleMood={companion.mood} onSpeakingChange={setSpeaking} playLabel="▶ Послушать Даниила" showSettings={false}/>
    {current?<><div className={s.adventureNav}>
      <button type="button" className={s.guideChip} disabled={currentIndex===0} onClick={()=>{setIndex(currentIndex-1);setReaction("")}}>← Назад</button>
      {done.includes(current.id)?<button type="button" className={s.guideChip} onClick={()=>{setIndex(null);setReaction("")}}>К следующему разделу</button>:<button type="button" className={s.adventurePrimary} onClick={mark}>Отметить знакомство ✓</button>}
      <button type="button" className={s.guideChip} disabled={currentIndex===route.stops.length-1} onClick={()=>{setIndex(currentIndex+1);setReaction("")}}>Дальше →</button>
    </div><div className={s.adventureStops}>{route.stops.map((item,i)=><button type="button" key={item.id} aria-current={i===currentIndex?"step":undefined} onClick={()=>{setIndex(i);setReaction("")}} aria-label={(done.includes(item.id)?"Знакомый раздел: ":"Остановка: ")+item.title} title={item.title}>{done.includes(item.id)?"✓":i+1}</button>)}</div></>:<div className={s.adventureNav}><button type="button" className={s.adventurePrimary} onClick={browse}>Выбрать другой маршрут</button><button type="button" className={s.guideChip} onClick={()=>{save(resetAdventureRoute(state,route.id));setIndex(null);setReaction("")}}>Пройти ещё раз</button></div>}
    </>}
    <small>Знакомство отмечаешь только ты. Прогресс хранится на этом устройстве, без аккаунта; это не оценка твоей духовной жизни.</small>
  </div>}
 </details>
}
