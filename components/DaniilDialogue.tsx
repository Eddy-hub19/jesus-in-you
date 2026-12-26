"use client"
import {useState,useRef,useEffect} from "react"
import {expressionForMood,expressionForPose} from "./mascot-expressions.mjs"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {dialogueScene,dialogueChoose} from "./mascot-dialogue.mjs"
import {mascotPose} from "./mascot-journey.mjs"
import {companionMood,type Companion} from "./mascot-daily.mjs"
import s from "./DaniilGuide.module.css"

export default function DaniilDialogue({mood,onClose,onSuggestion,onNavigate}:{mood:Companion["mood"];onClose:()=>void;onSuggestion:()=>void;onNavigate:()=>void}){
 const [history,setHistory]=useState(["start"]),[speaking,setSpeaking]=useState(false)
 const title=useRef<HTMLHeadingElement>(null)
 const id=history.at(-1)||"start",scene=dialogueScene(id),step=history.length-1
 const style=companionMood({mood}),portrait=step===0?style.previewImage:scene.image,text=step===0?style.greeting+" "+scene.text:scene.text
 useEffect(()=>{setSpeaking(false);title.current?.focus({preventScroll:true})},[id])
 return <section className={s.dialogue} aria-labelledby="daniil-dialogue-title">
  <div className={s.dialogueToolbar}><button type="button" className={s.guideChip} onClick={onClose}>← Все подсказки</button><button type="button" className={s.guideChip} disabled={step===0} onClick={()=>setHistory(["start"])}>Сначала ↻</button></div>
  <div className={s.dialogueScene} key={id} data-mood={portrait}>
   <LivingDaniil fallback={mascotPose(portrait)} waveOnView={false} speaking={speaking} gesture={step===0?expressionForMood(mood):expressionForPose(portrait)}/>
   <div><small>Даниил</small><h3 id="daniil-dialogue-title" ref={title} tabIndex={-1}>{scene.title}</h3><p>{text}</p></div>
  </div>
  {step>0&&<div className={s.dialogueChoiceBubble}>Ты: {dialogueScene(history[history.length-2]).choices?.find(c=>c.next===id)?.label}</div>}
  {scene.choices&&<div className={s.dialogueOptions}>{scene.choices.map(c=><button type="button" key={c.next} onClick={()=>setHistory(old=>dialogueChoose(old,c.next))}>{c.label}<span aria-hidden="true">→</span></button>)}</div>}
  {scene.link&&<div className={s.dialogueOptions}><a className={s.inviteLink} href={scene.link.href} onClick={onNavigate}>{scene.link.label} →</a>{scene.extra&&<a className={s.guideChip} href={scene.extra.href} onClick={onNavigate}>{scene.extra.label} →</a>}</div>}
  <GuideVoice text={scene.title+" "+text} styleMood={mood} onSpeakingChange={setSpeaking}/>
  <div className={s.dialogueToolbar}>{step>0?<button type="button" className={s.guideChip} onClick={()=>setHistory(old=>old.slice(0,-1))}>← Назад к выбору</button>:<button type="button" className={s.guideChip} onClick={onSuggestion}>Предложи занятие сам ✧</button>}</div>
  <small>Это интерактивный сценарий навигации, не разговор с настоящим Даниилом или ИИ. Выборы не сохраняются и не отправляются на сервер.</small>
 </section>
}
