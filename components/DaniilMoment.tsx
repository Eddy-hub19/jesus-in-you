"use client"
import {useEffect,useState} from "react"
import LivingDaniil from "./LivingDaniil"
import MascotGreeting from "./MascotGreeting"
import DaniilAdventure from "./DaniilAdventure"
import DaniilToday from "./DaniilToday"
import DaniilExpressions from "./DaniilExpressions"
import DaniilQuests from "./DaniilQuests"
import {DIALOGUE_EVENT} from "./mascot-dialogue.mjs"
import {cleanShortcuts,shortcutOptions,SHORTCUT_KEY} from "./activity-tools.mjs"
import s from "./DaniilGuide.module.css"
export default function DaniilMoment(){
 const [shortcuts,setShortcuts]=useState<string[]>([])
 const [speaking,setSpeaking]=useState(false)
 const [interactiveOpen,setInteractiveOpen]=useState(false)
 useEffect(()=>{function load(){try{setShortcuts(cleanShortcuts(JSON.parse(localStorage.getItem(SHORTCUT_KEY)||"[]")))}catch{}}load();addEventListener("ci-activity-shortcuts",load);return()=>removeEventListener("ci-activity-shortcuts",load)},[])
 return <section className={s.moment} aria-labelledby="daniil-moment-title" style={{gridTemplateColumns:"minmax(0,1fr)",gap:12,padding:"16px",borderRadius:28,background:"linear-gradient(145deg,var(--card),var(--tone-0,var(--bg)))"}}>
    <div style={{display:"grid",gridTemplateColumns:"clamp(72px,21vw,116px) minmax(0,1fr)",alignItems:"center",gap:12}}>
      <LivingDaniil fallback="/img/daniil-celebrate.webp" waveOnView speaking={speaking} className={s.momentPortrait}/>
      <div style={{minWidth:0}}><h2 id="daniil-moment-title">Привет! Я Даниил</h2><p style={{margin:0,lineHeight:1.5}}>Давай начнём с того, что тебе сейчас нужно.</p></div>
    </div>
    <div className={s.momentActions} style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:8}}>
      <a href="/word" style={{display:"grid",placeItems:"center",textAlign:"center"}}>Слово дня</a>
      <a href="/bible" style={{display:"grid",placeItems:"center",textAlign:"center"}}>Читать Библию</a>
      <button type="button" style={{gridColumn:"1 / -1"}} onClick={()=>window.dispatchEvent(new Event(DIALOGUE_EVENT))}>Помоги мне выбрать →</button>
    </div>
    <details style={{minWidth:0}}><summary style={{cursor:"pointer",padding:"8px 0",fontWeight:650}}>Другие занятия и приветствие</summary>
      <div className={s.momentActions} style={{marginTop:8}}><a href="/?quiz=open">Викторина</a><a href="/activities#daniil-play">Игровая зона</a><a href="/activities?view=garden">Сад добра</a><a href="/activities?view=creative">Мастерская</a><a href="/questions#prayers">Помолиться</a></div>
      <MascotGreeting onSpeakingChange={setSpeaking}/>
      {shortcuts.length>0&&<details style={{marginTop:10}}><summary>Мои быстрые ссылки</summary><div className={s.momentActions}>{shortcuts.map(id=>{const link=shortcutOptions.find(o=>o.id===id);return link?<a key={id} href={link.href}>{link.label}</a>:null})}<a href="/activities?view=creative">Настроить</a></div></details>}
    </details>
    <details data-ci-interactive-guide="295" onToggle={e=>setInteractiveOpen(e.currentTarget.open)}><summary style={{cursor:"pointer",padding:"8px 0",fontWeight:650}}>Живой Даниил — реакции и маленькие шаги</summary>{interactiveOpen&&<LivingDaniil fallback="/img/daniil-wave-still.webp" className={s.interactivePortrait} interactive waveOnView={false}/>}</details>
    <DaniilToday/>
    <DaniilQuests/>
    <DaniilAdventure/>
    <DaniilExpressions/>
  </section>
}
