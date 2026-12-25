"use client"
import s from "./DaniilGuide.module.css"
export default function DaniilMoment(){
  return <section className={s.moment} aria-labelledby="daniil-moment-title">
    <img src="/img/daniil-white-1.webp" alt="" width={100} height={100} loading="lazy" decoding="async"/>
    <div><h2 id="daniil-moment-title">Проведём время вместе?</h2>
      <p>Выбери маленький шаг на сегодня.</p>
      <div className={s.momentActions}><a href="/word">Слово дня</a><a href="/?quiz=open">Викторина</a><button type="button" onClick={()=>window.dispatchEvent(new Event("ci-daniil-open"))}>Даниил, предложи идею →</button></div>
    </div>
  </section>
}
