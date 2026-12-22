"use client"
import {useCallback,useEffect,useRef,useState} from "react"

type Kind="lesson"|"level"|"badge"|"certificate"
type Celebration={kind:Kind;title:string;detail:string}
const paths:Record<Kind,string>={lesson:"mentor-4.webp",level:"mentor-0.webp",badge:"mentor-2.webp",certificate:"mentor-5.webp"}
const key="ci-academy-sound-v1"
export function useAcademyCelebration(){
 const [enabled,setEnabled]=useState(true),[volume,setVolume]=useState(.5),[loaded,setLoaded]=useState(false)
 const [event,setEvent]=useState<Celebration|null>(null)
 const audio=useRef<HTMLAudioElement|null>(null)
 useEffect(()=>{try{const raw=localStorage.getItem(key);if(raw){const p=JSON.parse(raw);setEnabled(p.enabled!==false);if([.25,.5,.8].includes(p.volume))setVolume(p.volume)}}catch{}setLoaded(true);return()=>{audio.current?.pause()}},[])
 useEffect(()=>{if(loaded)try{localStorage.setItem(key,JSON.stringify({enabled,volume}))}catch{}},[enabled,volume,loaded])
 useEffect(()=>{if(!event)return;const id=window.setTimeout(()=>setEvent(null),5000);return()=>window.clearTimeout(id)},[event])
 const play=useCallback((kind:Kind)=>{try{audio.current?.pause();const a=new Audio("/academy/sounds/"+kind+".wav");a.volume=volume;audio.current=a;void a.play().catch(()=>{})}catch{}},[volume])
 const celebrate=useCallback((kind:Kind,title:string,detail:string)=>{setEvent({kind,title,detail});if(enabled)play(kind)},[enabled,play])
 const overlay=event?<aside role="status" aria-live="polite" style={{position:"fixed",right:20,bottom:20,zIndex:50,maxWidth:330,background:"#fffaf2",color:"#332b27",border:"2px solid #b98a6d",borderRadius:22,padding:18,boxShadow:"0 8px 26px #332b2733",display:"flex",gap:12,alignItems:"center"}}>
  <img src={"/academy/"+paths[event.kind]} alt="Даня, персонаж Христос в тебе" width={76} height={76} style={{borderRadius:16}}/>
  <div><strong>{event.title}</strong><p style={{margin:"4px 0"}}>{event.detail}</p><small>Слава Иисусу! · Даня</small></div>
  <button aria-label="Закрыть поздравление" onClick={()=>setEvent(null)} style={{alignSelf:"start",cursor:"pointer",border:0,background:"transparent",fontSize:20}}>×</button>
 </aside>:null
 const settings=<details style={{margin:"12px 0"}}><summary>Звуки достижений</summary>
  <label><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)}/> Включить звуки</label>{" "}
  <label>Громкость <select value={volume} onChange={e=>setVolume(Number(e.target.value))}><option value={.25}>Тихо</option><option value={.5}>Средне</option><option value={.8}>Громко</option></select></label>{" "}
  <button type="button" onClick={()=>play("badge")}>Послушать</button>
 </details>
 return {celebrate,overlay,settings}
}
