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
 useEffect(()=>{function load(){try{setShortcuts(cleanShortcuts(JSON.parse(localStorage.getItem(SHORTCUT_KEY)||"[]")))}catch{}}load();addEventListener("ci-activity-shortcuts",load);return()=>removeEventListener("ci-activity-shortcuts",load)},[])
 return <section className={s.moment} aria-labelledby="daniil-moment-title">
    <LivingDaniil fallback="/img/daniil-celebrate.webp" interactive speaking={speaking} className={s.momentPortrait}/>
    <div><h2 id="daniil-moment-title">Проведём время вместе?</h2>
      <p>Привет! Давай выберем маленький шаг на сегодня.</p>
      <div className={s.momentActions}><a href="/word">Слово дня</a><a href="/?quiz=open">Викторина</a><a href="/activities#daniil-play">Игровая зона</a><a href="/activities?view=garden">Сад добра</a><a href="/activities?view=creative">Мастерская</a><a href="/questions#prayers">Помолиться</a><button type="button" onClick={()=>window.dispatchEvent(new Event(DIALOGUE_EVENT))}>Поговорить с Даниилом →</button></div>
      <MascotGreeting onSpeakingChange={setSpeaking}/>
      {shortcuts.length>0&&<details style={{marginTop:10}}><summary>Мои быстрые ссылки</summary><div className={s.momentActions}>{shortcuts.map(id=>{const link=shortcutOptions.find(o=>o.id===id);return link?<a key={id} href={link.href}>{link.label}</a>:null})}<a href="/activities?view=creative">Настроить</a></div></details>}
    </div>
    <DaniilToday/>
    <DaniilQuests/>
    <DaniilAdventure/>
    <DaniilExpressions/>
  </section>
}
