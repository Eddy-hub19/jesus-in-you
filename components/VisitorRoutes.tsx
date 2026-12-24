"use client"

import { useState } from "react"
import { visitorJourneys } from "@/lib/site-navigation"

export default function VisitorRoutes() {
  const [selected, setSelected] = useState<string | null>(null)
  const active = visitorJourneys.find(route => route.id === selected)
  return <section className="ci-visitor-route" id="visitor-route" aria-labelledby="visitor-routes-title">
    <div className="container">
      <div className="ci-route-intro">
        <img src="/img/daniil-white-1.webp" alt="" width="106" height="106" loading="lazy"/>
        <div><h2 id="visitor-routes-title">С чего начать?</h2><p>Привет, я Даниил! Расскажи, что привело тебя сюда, и я покажу несколько подходящих материалов.</p></div>
      </div>
      <div role="group" aria-label="Выберите, что хотите найти" className="ci-route-options">
        {visitorJourneys.map(route => <button key={route.id} type="button" data-tone={route.tone} aria-pressed={selected === route.id} onClick={() => setSelected(route.id)}><strong>{route.title}</strong><span>{route.text}</span></button>)}
      </div>
      {active && <div className="ci-route-result" aria-live="polite">
        <div><strong>{active.message}</strong><p>Выбери любой шаг — проходить всё по порядку необязательно.</p></div>
        <div className="ci-route-links">{active.links.map((link,i)=><a href={link.href} key={link.href}><span>{i+1}</span><strong>{link.title}</strong><span aria-hidden="true">→</span></a>)}</div>
        <button type="button" className="chip" onClick={()=>setSelected(null)}>Выбрать другой путь</button>
      </div>}
      <div className="ci-route-footer"><a className="textlink" href="/blog?view=feed">Посмотреть новые материалы →</a><a className="textlink" href="/?tour=1#site-tour">Экскурсия по сайту →</a></div>
    </div>
  </section>
}
