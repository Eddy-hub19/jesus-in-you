"use client"
import {useEffect,useRef,useState} from "react"
import type {DailyWord} from "@/lib/daily-word"

function localDate(){
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Rome",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date())
 const p=(key:string)=>parts.find(x=>x.type===key)?.value
 return p("year")+"-"+p("month")+"-"+p("day")
}
export default function HomeDailyWord({initial}:{initial:DailyWord|null}){
 const [word,setWord]=useState(initial)
 const dialog=useRef<HTMLDialogElement>(null)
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
 const openWord=()=>{
  const el=dialog.current
  if(!el||el.open)return
  el.showModal()
  try{localStorage.setItem("ci-daily-popup-date-v1",word?.date??localDate())}catch{}
 }
 const closeWord=()=>dialog.current?.close()
 useEffect(()=>{
  if(!word)return
  const explicit=()=>location.hash==="#daily-word"||new URLSearchParams(location.search).get("verse")==="1"
  const hash=()=>{if(explicit())openWord()}
  const click=(e:MouseEvent)=>{
   const a=e.target instanceof Element?e.target.closest("a[href]"):null
   if(a?.getAttribute("href")==="#daily-word"){e.preventDefault();openWord()}
  }
  window.addEventListener("hashchange",hash)
  window.addEventListener("ci-daily-open",openWord)
  document.addEventListener("click",click)
  const timer=setTimeout(()=>{
   if(document.hidden||new URLSearchParams(location.search).get("quiz")==="open")return
   if(explicit()){openWord();return}
   try{if(localStorage.getItem("ci-daily-popup-date-v1")===word.date)return}catch{}
   if(!document.querySelector("dialog[open],#burger-panel.is-open,[role=dialog]"))openWord()
  },650)
  return()=>{clearTimeout(timer);window.removeEventListener("hashchange",hash);window.removeEventListener("ci-daily-open",openWord);document.removeEventListener("click",click)}
 },[word?.date])
 return <>
  <button type="button" className="daily-open-link" onClick={openWord}>Слово дня</button>
  <dialog ref={dialog} id="daily-word" className="daily-popup" aria-labelledby="daily-home-title" data-word-date={word?.date} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeWord()}}}>
   <header className="daily-popup-heading"><img src="/img/daniil-original-read.webp" width={52} height={52} decoding="async" alt=""/><div><h2 id="daily-home-title">Слово и молитва дня</h2>{word&&<time dateTime={word.date}>{new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(word.date+"T12:00:00Z"))}</time>}</div><button type="button" aria-label="Закрыть слово дня" onClick={closeWord} autoFocus>×</button></header>
   {word?<><blockquote>«{word.verse}»<cite>{word.reference} · Синодальный перевод</cite></blockquote><div className="daily-popup-prayer"><strong>Молитва дня</strong><p>{word.prayer}</p></div><details className="compact-daily-more"><summary>Размышление</summary><p>{word.explanation}</p><a className="textlink" href={"/word/"+word.date}>Читать полностью →</a></details></>:null}
   <div className="daily-popup-actions"><button type="button" className="btn btn--accent" onClick={closeWord}>Аминь · закрыть</button><button type="button" className="btn btn--dark" onClick={()=>{closeWord();window.dispatchEvent(new Event("ci-quiz-open"))}}>Пройти викторину</button><a className="textlink" href="/word">Архив слов →</a></div>
  </dialog>
 </>
}
