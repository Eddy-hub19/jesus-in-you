"use client"
import {useEffect,useState} from "react"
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
 return <section id="daily-word" className="daily-home" aria-labelledby="daily-home-title" data-word-date={word.date}>
  <div className="personal-section-head"><h2 id="daily-home-title">Слово и молитва дня<span className="dot">.</span></h2><time dateTime={word.date}>{new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(word.date+"T12:00:00Z"))}</time></div>
  <div className="daily-home-body"><img src="/img/daniil-original-read.webp" className="personal-pose" width={180} height={180} loading="lazy" decoding="async" alt=""/>
   <div><h3>{word.title}</h3><blockquote>«{word.verse}»<cite>{word.reference} · Синодальный перевод</cite></blockquote><p>{word.explanation}</p><div className="daily-prayer"><strong>Молитва дня</strong><p>{word.prayer}</p></div><div className="daily-home-links"><a className="textlink" href={"/word/"+word.date}>Размышление и вопросы →</a><a className="textlink" href="/word">Архив слов →</a></div></div>
  </div>
 </section>
}
