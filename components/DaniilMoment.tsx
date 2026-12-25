"use client"
import {useEffect,useState} from "react"
import {cleanShortcuts,shortcutOptions,SHORTCUT_KEY} from "./activity-tools.mjs"
import s from "./DaniilGuide.module.css"
export default function DaniilMoment(){
 const [shortcuts,setShortcuts]=useState<string[]>([])
 useEffect(()=>{function load(){try{setShortcuts(cleanShortcuts(JSON.parse(localStorage.getItem(SHORTCUT_KEY)||"[]")))}catch{}}load();addEventListener("ci-activity-shortcuts",load);return()=>removeEventListener("ci-activity-shortcuts",load)},[])
 return <section className={s.moment} aria-labelledby="daniil-moment-title">
    <img src="/img/daniil-celebrate.webp" alt="" width={100} height={100} loading="lazy" decoding="async"/>
    <div><h2 id="daniil-moment-title">Проведём время вместе?</h2>
      <p>Выбери маленький шаг на сегодня.</p>
      <div className={s.momentActions}><a href="/word">Слово дня</a><a href="/?quiz=open">Викторина</a><a href="/activities">Игровая зона</a><a href="/activities?view=creative">Мастерская</a><button type="button" onClick={()=>window.dispatchEvent(new Event("ci-daniil-open"))}>Даниил, предложи идею →</button></div>
      {shortcuts.length>0&&<details style={{marginTop:10}}><summary>Мои быстрые ссылки</summary><div className={s.momentActions}>{shortcuts.map(id=>{const link=shortcutOptions.find(o=>o.id===id);return link?<a key={id} href={link.href}>{link.label}</a>:null})}<a href="/activities?view=creative">Настроить</a></div></details>}
    </div>
  </section>
}
