"use client"
import {useEffect,useState} from "react"
import dynamic from "next/dynamic"
import {usePathname} from "next/navigation"
import {isPublicHref} from "@/lib/public-scope.mjs"
const Quiz=dynamic(()=>import("./Quiz"),{ssr:false,loading:()=> <span role="status">Загружаю викторину…</span>})
const KEY="ci-guide-invitation-day-v1"
function dateInItaly(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Rome",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}
export default function PersonalGuide(){
 const pathname=usePathname()||"/"
 const [open,setOpen]=useState(false),[invitation,setInvitation]=useState(false),[quiz,setQuiz]=useState(false)
 const closeInvitation=()=>{setInvitation(false);try{localStorage.setItem(KEY,dateInItaly())}catch{}}
 const launchQuiz=()=>{closeInvitation();setOpen(false);setQuiz(true)}
 useEffect(()=>{
  const handler=()=>{setInvitation(false);setOpen(true)}
  const quizHandler=()=>{try{localStorage.setItem(KEY,dateInItaly())}catch{};setInvitation(false);setOpen(false);setQuiz(true)}
  window.addEventListener("ci-daniil-open",handler);window.addEventListener("ci-quiz-open",quizHandler)
  return()=>{window.removeEventListener("ci-daniil-open",handler);window.removeEventListener("ci-quiz-open",quizHandler)}
 },[])
 useEffect(()=>{
  setInvitation(false);setOpen(false)
  if(pathname!=="/")return
  const p=new URLSearchParams(location.search)
  if(p.get("quiz")==="open"){setQuiz(true);return}
  if(p.get("verse")==="1"){location.hash="daily-word";return}
  const timer=setTimeout(()=>{
   if(document.hidden)return
   try{if(localStorage.getItem(KEY)===dateInItaly())return;localStorage.setItem(KEY,dateInItaly())}catch{}
   setInvitation(true)
  },12000)
  return()=>clearTimeout(timer)
 },[pathname])
 if(pathname.startsWith("/admin")||!isPublicHref(pathname))return null
 const pose=invitation?"read":pathname.startsWith("/word")||pathname.startsWith("/blog")||pathname.startsWith("/books")?"read":pathname.startsWith("/my-testimonies")?"quiet":pathname.startsWith("/about")?"think":pathname.startsWith("/ministry")?"guide":"hello"
 return <div className="personal-guide">
  {!quiz&&(open||invitation)&&<div className="personal-guide-panel" role="region" aria-label="Даниил — проводник"><div className="guide-panel-heading"><strong>{invitation?"Привет! Есть минутка?":"Куда хочешь перейти?"}</strong><button type="button" aria-label="Закрыть предложение Даниила" onClick={()=>{closeInvitation();setOpen(false)}}>×</button></div>{invitation&&<p>Почитай стих дня и помолись вместе со мной или проверь свои знания Писания.</p>}<a href={pathname==="/"?"#daily-word":"/#daily-word"} onClick={()=>{closeInvitation();setOpen(false)}}>Стих и молитва дня →</a><button className="guide-quiz-link" type="button" onClick={launchQuiz}>Пройти викторину →</button>{!invitation&&<><a href="/about" onClick={()=>setOpen(false)}>Мой путь с Богом →</a><a href="/my-testimonies" onClick={()=>setOpen(false)}>Мои свидетельства →</a><a href="/blog" onClick={()=>setOpen(false)}>Блог →</a><a href="/contact" onClick={()=>setOpen(false)}>Связаться →</a></>}</div>}
  {!quiz&&<button type="button" aria-label={open||invitation?"Закрыть проводника":"Открыть проводника по сайту"} aria-expanded={open||invitation} onClick={()=>{if(invitation){closeInvitation();setOpen(false)}else setOpen(v=>!v)}}><img className="personal-pose" key={pose} src={"/img/daniil-original-"+pose+".webp"} alt="" width={60} height={60} decoding="async" loading="lazy"/></button>}
  {quiz&&<Quiz manual onDismiss={()=>setQuiz(false)}/>}
 </div>
}
