"use client"
import {useState} from "react"
import notes from "@/data/union-study.json"
import {studyConnections,connectionQuestion} from "@/lib/study-connections.mjs"
import styles from "./StudyConnectionMap.module.css"

type Entry={verses:{verse:{book:number;chapter:number;verse:number;ref:string;text:string}}[];related:{book:number;chapter:number;verse:number;ref:string;text:string;reason:string}[]}
export default function StudyConnectionMap({lessonId}:{lessonId:string}) {
  const [selected,setSelected]=useState("")
  const [practice,setPractice]=useState(false)
  const [answer,setAnswer]=useState("")
  const [index,setIndex]=useState(0)
  const entry=(notes as Record<string,Entry>)[lessonId]
  const map=studyConnections(entry?.verses.map(v=>v.verse)||[],entry?.related||[])
  if(!map.anchor||!map.links.length)return null
  const active=map.links.find(l=>l.id===selected)||map.links[0]
  const question=connectionQuestion(map,index)
  return <section className={styles.map} aria-label="Карта связей Писания">
    <h3>Карта связей Писания</h3>
    <p>Исследуй, как места Писания связаны с темой урока.</p>
    <details>
      <summary>Открыть карту</summary>
      <div className={styles.anchor}><small>Основное место</small><h4>{map.anchor.ref}</h4><p>{map.anchor.text}</p></div>
      <div className={styles.line} aria-hidden="true"/>
      <div className={styles.links} aria-label="Связанные места">
        {map.links.map(l=><button key={l.id} aria-pressed={active.id===l.id} onClick={()=>{setSelected(l.id);setPractice(false);setAnswer("")}}>{l.ref}</button>)}
      </div>
      <article className={styles.detail} aria-live="polite">
        <h4>{active.ref}</h4><p>{active.text}</p>
        <strong>Почему связано</strong><p>{active.reason}</p>
      </article>
      {question&&<><button className={styles.action} onClick={()=>{setPractice(!practice);setAnswer("")}}>{practice?"Закрыть проверку":"Проверить понимание связей"}</button>
        {practice&&<div className={styles.quiz}>
          <h4>Какая связь указана для {question.target.ref}?</h4>
          {question.options.map(o=><button key={o.id} aria-pressed={answer===o.id} onClick={()=>setAnswer(o.id)}>{o.label}</button>)}
          {answer&&<div role="status"><p>{answer===question.answer?"Верно!":"Попробуй ещё раз."}</p>
            {answer===question.answer&&<><p>{question.target.reason}</p><button onClick={()=>{setIndex(i=>i+1);setAnswer("")}}>Следующий вопрос</button></>}
          </div>}
        </div>}
      </>}
    </details>
  </section>
}
