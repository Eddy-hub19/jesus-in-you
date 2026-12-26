"use client"
import {useEffect,useState} from "react"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {mascotPose} from "./mascot-journey.mjs"
import {cleanCompanion,companionMood,COMPANION_KEY,COMPANION_EVENT,type Companion} from "./mascot-daily.mjs"
import {expressionForMood} from "./mascot-expressions.mjs"
import {type ActivityId,type Progress} from "./activity-tools.mjs"
import {PLAY_KEY,playStyles,cleanPlay,playRecommendation,type PlayPrefs} from "./play-world.mjs"
import s from "./PlayWorld.module.css"

export default function DaniilPlay({progress,onPlay}:{progress:Progress;onPlay:(id:ActivityId)=>void}){
 const [prefs,setPrefs]=useState<PlayPrefs>(()=>cleanPlay(null)),[companion,setCompanion]=useState<Companion>(()=>cleanCompanion(null))
 const [revision,setRevision]=useState(0),[speaking,setSpeaking]=useState(false),[problem,setProblem]=useState(false)
 useEffect(()=>{
  function read(){try{setPrefs(cleanPlay(JSON.parse(localStorage.getItem(PLAY_KEY)||"null")));setCompanion(cleanCompanion(JSON.parse(localStorage.getItem(COMPANION_KEY)||"null")))}catch{setProblem(true)}}
  read();addEventListener("storage",read);addEventListener(COMPANION_EVENT,read)
  return()=>{removeEventListener("storage",read);removeEventListener(COMPANION_EVENT,read)}
 },[])
 function choose(id:PlayPrefs["style"]){
  const next=cleanPlay({style:id});setPrefs(next);setRevision(n=>n+1)
  try{localStorage.setItem(PLAY_KEY,JSON.stringify(next));setProblem(false)}catch{setProblem(true)}
 }
 const rec=playRecommendation(prefs,progress),mood=companionMood(companion)
 const text=mood.greeting+" "+rec.text
 return <section id="daniil-play" className={s.card} aria-labelledby="daniil-play-title" data-no-sound data-play-focused>
  <div className={s.header}><div><h2 id="daniil-play-title">Твоё приключение с Даниилом</h2><p>Выбери, чем хочешь заняться. Я сразу покажу идею игры.</p></div><a href="/#daniil-today">Настроить характер Даниила →</a></div>
  <div className={s.styles} role="group" aria-label="Любимый формат игры">{playStyles.map(style=><button type="button" key={style.id} onClick={()=>choose(style.id)} aria-pressed={prefs.style===style.id}><strong>{style.label}</strong><small>{style.description}</small></button>)}</div>
  <div className={s.scene} data-mood={mood.id}>
   <LivingDaniil fallback={mascotPose(rec.image)} gesture={expressionForMood(mood.id)} gestureKey={revision+"-"+rec.title} speaking={speaking} waveOnView={false}/>
   <div aria-live="polite"><small>Моя рекомендация</small><h3>{rec.title}</h3><p>{text}</p>{rec.id?<button className={s.primary} type="button" onClick={()=>onPlay(rec.id!)}>Играть вместе →</button>:<a className={s.primary} href={rec.href}>Войти в сад →</a>}</div>
  </div>
  <GuideVoice text={text} styleMood={companion.mood} onSpeakingChange={setSpeaking} showSettings={false} playLabel="▶ Послушать Даниила"/>
  <small>{problem?"Не удалось прочитать или сохранить настройки в браузере.":"Выбранный формат и отметки игр учитываются только на этом устройстве. Все игры остаются доступны."}</small>
 </section>
}
