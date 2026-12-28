"use client"

import { useEffect, useState } from "react"
import { visitorJourneys } from "@/lib/site-navigation"

export default function VisitorRoutes() {
  const [selected, setSelected] = useState<string | null>(null)
  const [remember,setRemember] = useState(false)
  const [restored,setRestored] = useState(false)
  const key = "ci-visitor-route-v35"
  useEffect(()=>{try{const saved=localStorage.getItem(key);if(saved&&visitorJourneys.some(route=>route.id===saved)){setSelected(saved);setRemember(true);setRestored(true)}}catch{}},[])
  function choose(id:string|null,save=remember){setSelected(id);setRestored(false);try{if(save&&id)localStorage.setItem(key,id);else localStorage.removeItem(key)}catch{}}
  function changeRemember(value:boolean){setRemember(value);try{if(value&&selected)localStorage.setItem(key,selected);else localStorage.removeItem(key)}catch{}}
  const active = visitorJourneys.find(route => route.id === selected)
  return <section className="ci-visitor-route" id="visitor-route" aria-labelledby="visitor-routes-title">
    <div className="container">
      <div className="ci-route-intro">
        <img src="/img/daniil-white-1.webp" alt="" width="106" height="106" loading="lazy"/>
        <div><h2 id="visitor-routes-title">С чего начать?</h2><p>Привет, я Даниил! Расскажи, что привело тебя сюда, и я покажу несколько подходящих материалов.</p></div>
      </div>
      <div role="group" aria-label="Выберите, что хотите найти" className="ci-route-options">
        {visitorJourneys.map(route => <button key={route.id} type="button" data-tone={route.tone} aria-pressed={selected === route.id} onClick={() => choose(route.id)}><strong>{route.title}</strong><span>{route.text}</span></button>)}
      </div>
      <label style={{display:"flex",alignItems:"center",gap:10,marginBlock:12}}><input type="checkbox" checked={remember} onChange={e=>changeRemember(e.target.checked)}/> Запомнить мой маршрут на этом устройстве</label>
      {active && <div className="ci-route-result" aria-live="polite">
        <div><strong>{restored?"С возвращением! Продолжим выбранный путь.":active.message}</strong><p>Выбери любой шаг — проходить всё по порядку необязательно.</p></div>
        <div className="ci-route-links">{active.links.map((link,i)=><a href={link.href} key={link.href}><span>{i+1}</span><strong>{link.title}</strong><span aria-hidden="true">→</span></a>)}</div>
        <button type="button" className="chip" onClick={()=>choose(null)}>Сбросить выбор</button>
      </div>}
      <div className="ci-route-footer" style={{flexWrap:"wrap"}}><a className="textlink" href="/bible">Открыть Библию →</a><a className="textlink" href="/activities">Игровая зона →</a><a className="textlink" href="/journal">Молитвенный дневник →</a><a className="textlink" href="/blog?view=feed">Посмотреть новые материалы →</a><a className="textlink" href="/?tour=1#site-tour">Экскурсия по сайту →</a></div>
    </div>
  </section>
}
