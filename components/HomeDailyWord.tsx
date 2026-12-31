"use client"
import {useEffect,useState} from "react"
import s from "@/app/HomeQuickLinks.module.css"
import type {DailyWord} from "@/lib/daily-word"

function localDate(){
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Rome",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date())
 const p=(key:string)=>parts.find(x=>x.type===key)?.value
 return p("year")+"-"+p("month")+"-"+p("day")
}
export default function HomeDailyWord({initial}:{initial:DailyWord|null}){
 const [word,setWord]=useState(initial)
 useEffect(()=>{
  let alive=true
  let last=initial?.date??""
  const refresh=async()=>{
   const date=localDate()
   if(date===last)return
   try{const {getDailyWord}=await import("@/lib/daily-word");const current=getDailyWord(date,date);if(alive&&current){last=date;setWord(current)}}catch{}
  }
  void refresh()
  const timer=setInterval(refresh,30000)
  const onVisible=()=>{if(!document.hidden)void refresh()}
  document.addEventListener("visibilitychange",onVisible)
  return ()=>{alive=false;clearInterval(timer);document.removeEventListener("visibilitychange",onVisible)}
 },[initial?.date])
 if(!word)return <section id="daily-word" className="daily-home"><h2>Слово и молитва дня</h2><a href="/word">Открыть архив →</a></section>
 return <section id="daily-word" className={"daily-home compact-daily "+s.daily335} aria-labelledby="daily-home-title" data-word-date={word.date}>
  <div className="daily-compact-heading"><span className={s.art}><img src="/img/daniil-original-read.webp" className="personal-pose" width={80} height={80} loading="lazy" decoding="async" alt=""/></span><div><h2 id="daily-home-title">Слово и молитва дня<span className="dot">.</span></h2><time dateTime={word.date}>{new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(word.date+"T12:00:00Z"))}</time></div></div>
  <blockquote>«{word.verse}»<cite>{word.reference} · Синодальный перевод</cite></blockquote>
  <div className="daily-prayer"><strong>Молитва дня</strong><p>{word.prayer}</p></div>
  <details className="compact-daily-more"><summary>Размышление</summary><p>{word.explanation}</p><a className="textlink" href={"/word/"+word.date}>Читать полностью →</a><a className="textlink" href="/word">Архив слов →</a></details>
  <div className="compact-daily-actions"><button type="button" className="btn btn--dark" onClick={()=>window.dispatchEvent(new Event("ci-quiz-open"))}>Пройти викторину</button><button type="button" className="textlink" onClick={()=>window.dispatchEvent(new Event("ci-daniil-open"))}>Спросить Даниила →</button></div>
 </section>
}
