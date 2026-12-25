"use client"
import {useEffect,useRef,useState} from "react"
import {claimSpeech,stopSpeech,speakOwned,useRussianVoices,useVoicePrefs,DEFAULT_GUIDE_VOICE,voiceLabel} from "./speech-tools"
import {companionMood,type Companion} from "./mascot-daily.mjs"
export default function GuideVoice({text,onSpeakingChange,styleMood,playLabel,showSettings=true}:{text:string;onSpeakingChange?:(value:boolean)=>void;styleMood?:Companion["mood"];playLabel?:string;showSettings?:boolean}){
 const {supported,voices}=useRussianVoices()
 const [prefs,setPrefs]=useVoicePrefs("christinyou:guide-voice:v1",DEFAULT_GUIDE_VOICE)
 const [playing,setPlaying]=useState(false),[audible,setAudible]=useState(false),[status,setStatus]=useState("")
 const owner=useRef(Symbol("guide")).current
 useEffect(()=>{onSpeakingChange?.(audible);return()=>onSpeakingChange?.(false)},[audible,onSpeakingChange])
 useEffect(()=>{setPlaying(false);setAudible(false);setStatus("");return()=>stopSpeech(owner)},[text,owner,styleMood])
 useEffect(()=>{const hush=()=>{if(document.hidden){stopSpeech(owner);setPlaying(false);setAudible(false)}};document.addEventListener("visibilitychange",hush);return()=>document.removeEventListener("visibilitychange",hush)},[owner])
 function stop(){stopSpeech(owner);setPlaying(false);setAudible(false)}
 function play(){
  claimSpeech(owner,()=>{setPlaying(false);setAudible(false);setStatus("Озвучка остановлена другим плеером.")})
  setPlaying(true);setStatus("")
  const mood=companionMood({mood:styleMood})
  speakOwned(owner,text,styleMood?{...prefs,rate:mood.rate,pitch:mood.pitch}:prefs,voices,()=>{stop();setStatus("Подсказка прочитана.")},()=>{stop();setStatus("Не удалось озвучить. Проверь русский голос в настройках устройства.")},()=>setAudible(true))
 }
 return <div style={{border:"1px solid var(--line)",borderRadius:13,padding:12,display:"grid",gap:8,color:"var(--ink)",background:"var(--card)"}} data-no-sound>
  <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:8}}>
   <button type="button" disabled={!supported} onClick={playing?stop:play} style={{font:"inherit",background:"var(--bg)",color:"var(--ink)",border:"1px solid var(--line)",borderRadius:12,padding:"9px 12px",cursor:"pointer"}}>{playing?"■ Остановить голос":(playLabel||"▶ Даниил, прочитай подсказку")}</button>
  </div>
  {showSettings&&<details><summary style={{cursor:"pointer",fontSize:".88rem"}}>Настроить голос проводника</summary><label style={{display:"grid",gap:6,marginTop:8,fontSize:".88rem"}}>Голос<select disabled={playing||!voices.length} value={voices.some(v=>v.voiceURI===prefs.uri)?prefs.uri:""} onChange={e=>setPrefs(p=>({...p,uri:e.target.value}))} style={{minWidth:0,maxWidth:"100%",padding:8,background:"var(--bg)",color:"var(--ink)",border:"1px solid var(--line)",borderRadius:8}}><option value="">Автоматически</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{voiceLabel(v)}</option>)}</select></label><small>Синтез речи устройства, не настоящий голос Даниила. Сетевой голос может передавать текст поставщику озвучки. Подсказка звучит только по нажатию.</small></details>}
  {!showSettings&&<small>Синтез речи устройства, только по нажатию.</small>}
  {(!supported||status)&&<small role="status">{status||"Озвучка здесь недоступна; подсказку можно прочитать."}</small>}
 </div>
}
