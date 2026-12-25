"use client"
import {useEffect,useRef,useState} from "react"
import {claimSpeech,stopSpeech,speakOwned,useRussianVoices,useVoicePrefs,DEFAULT_GUIDE_VOICE,voiceLabel} from "./speech-tools"
export default function GuideVoice({text}:{text:string}){
 const {supported,voices}=useRussianVoices()
 const [prefs,setPrefs]=useVoicePrefs("christinyou:guide-voice:v1",DEFAULT_GUIDE_VOICE)
 const [playing,setPlaying]=useState(false),[status,setStatus]=useState("")
 const owner=useRef(Symbol("guide")).current
 useEffect(()=>{setPlaying(false);setStatus("");return()=>stopSpeech(owner)},[text,owner])
 function stop(){stopSpeech(owner);setPlaying(false)}
 function play(){
  claimSpeech(owner,()=>{setPlaying(false);setStatus("Озвучка остановлена другим плеером.")})
  setPlaying(true);setStatus("")
  speakOwned(owner,text,prefs,voices,()=>{stop();setStatus("Подсказка прочитана.")},()=>{stop();setStatus("Не удалось озвучить. Проверь русский голос в настройках устройства.")})
 }
 return <div style={{border:"1px solid var(--line)",borderRadius:13,padding:12,display:"grid",gap:8,color:"var(--ink)",background:"var(--card)"}} data-no-sound>
  <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:8}}>
   <button type="button" disabled={!supported} onClick={playing?stop:play} style={{font:"inherit",background:"var(--bg)",color:"var(--ink)",border:"1px solid var(--line)",borderRadius:12,padding:"9px 12px",cursor:"pointer"}}>{playing?"■ Остановить голос":"▶ Даниил, прочитай подсказку"}</button>
  </div>
  <details><summary style={{cursor:"pointer",fontSize:".88rem"}}>Настроить голос проводника</summary><label style={{display:"grid",gap:6,marginTop:8,fontSize:".88rem"}}>Голос<select disabled={playing||!voices.length} value={voices.some(v=>v.voiceURI===prefs.uri)?prefs.uri:""} onChange={e=>setPrefs(p=>({...p,uri:e.target.value}))} style={{minWidth:0,maxWidth:"100%",padding:8,background:"var(--bg)",color:"var(--ink)",border:"1px solid var(--line)",borderRadius:8}}><option value="">Автоматически</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{voiceLabel(v)}</option>)}</select></label><small>Синтез речи устройства, не настоящий голос Даниила. Сетевой голос может передавать текст поставщику озвучки. Подсказка звучит только по нажатию.</small></details>
  {(!supported||status)&&<small role="status">{status||"Озвучка здесь недоступна; подсказку можно прочитать."}</small>}
 </div>
}
