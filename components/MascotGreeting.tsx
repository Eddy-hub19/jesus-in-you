"use client"

import {useEffect,useRef,useState} from "react"
import {claimSpeech,stopSpeech} from "./speech-tools"
import s from "./DaniilGuide.module.css"

const TEXT="Привет! Я Даниил, твой мультяшный проводник. Рад, что ты здесь! Давай читать Библию, молиться и открывать новое вместе."

export default function MascotGreeting({onSpeakingChange}:{onSpeakingChange?:(speaking:boolean)=>void}){
 const audio=useRef<HTMLAudioElement>(null)
 const owner=useRef(Symbol("mascot-greeting")).current
 const attempt=useRef(0)
 const requested=useRef(false)
 const [playing,setPlaying]=useState(false),[audible,setAudible]=useState(false),[error,setError]=useState("")
 useEffect(()=>{onSpeakingChange?.(audible);return()=>onSpeakingChange?.(false)},[audible,onSpeakingChange])
 function stop(){
  ++attempt.current;requested.current=false;audio.current?.pause();setPlaying(false);setAudible(false);stopSpeech(owner)
 }
 useEffect(()=>{
  const el=audio.current
  const onHidden=()=>{if(document.hidden){++attempt.current;requested.current=false;el?.pause();setPlaying(false);setAudible(false);stopSpeech(owner)}}
  document.addEventListener("visibilitychange",onHidden)
  return()=>{document.removeEventListener("visibilitychange",onHidden);++attempt.current;requested.current=false;el?.pause();stopSpeech(owner)}
 },[owner])
 function toggle(){
  const el=audio.current;if(!el)return
  if(requested.current){stop();return}
  claimSpeech(owner,()=>{++attempt.current;requested.current=false;el.pause();setPlaying(false);setAudible(false)})
  const id=++attempt.current
  requested.current=true;setPlaying(true);setError("")
  if(el.ended)el.currentTime=0
  void el.play().catch(()=>{if(id===attempt.current){stop();setError("Не удалось воспроизвести. Можно повторить или прочитать текст.")}})
 }
 function finished(){if(requested.current)stop()}
 return <div data-no-sound style={{display:"grid",gap:6,margin:"10px 0",minWidth:0}}>
  <div className={s.momentActions}><button type="button" onClick={toggle} aria-pressed={playing}>{playing?"■ Остановить приветствие":"▶ Послушать приветствие"}</button></div>
  <audio ref={audio} src="/daniil-greeting.mp3" preload="none" onPlaying={()=>setAudible(requested.current)} onWaiting={()=>setAudible(false)} onPause={()=>setAudible(false)} onEnded={finished} onError={()=>{if(requested.current){stop();setError("Не удалось загрузить приветствие. Текст доступен ниже.")}}}/>
  <details style={{fontSize:".8rem",lineHeight:1.55,overflowWrap:"anywhere"}}><summary style={{cursor:"pointer"}}>Текст приветствия · синтетический голос</summary><p style={{margin:"6px 0"}}>{TEXT}</p><small>Оригинальный искусственный голос персонажа, не запись и не имитация настоящего голоса Даниила.</small></details>
  {error&&<small role="status">{error}</small>}
 </div>
}
