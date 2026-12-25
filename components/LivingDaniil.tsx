"use client"

import {useCallback,useEffect,useRef,useState} from "react"
import {canAnimateMascot} from "./mascot-journey.mjs"
import s from "./DaniilGuide.module.css"

const MOTION_QUERY="(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
const STILL="/img/daniil-wave-still.webp"
const WAVE="/img/daniil-wave.gif"

// The animated image is requested only after this portrait is actually visible
// and the visitor's device and settings permit motion. No autoplay audio.
export default function LivingDaniil({fallback,interactive=false,speaking=false,waveOnView=true,className=""}:{fallback:string;interactive?:boolean;speaking?:boolean;waveOnView?:boolean;className?:string}){
 const element=useRef<HTMLDivElement>(null)
 const [enabled,setEnabled]=useState(false),[visible,setVisible]=useState(false),[pageVisible,setPageVisible]=useState(false)
 const [playing,setPlaying]=useState(false),[loaded,setLoaded]=useState(false)
 const seen=useRef(false),timer=useRef<number|undefined>(undefined)
 const stop=useCallback(()=>{if(timer.current!==undefined)window.clearTimeout(timer.current);timer.current=undefined;setPlaying(false);setLoaded(false)},[])
 useEffect(()=>{
  const media=window.matchMedia(MOTION_QUERY)
  const update=()=>{setEnabled(media.matches&&document.documentElement.dataset.motion==="on");setPageVisible(!document.hidden)}
  const observer=new MutationObserver(update)
  observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]})
  media.addEventListener("change",update);document.addEventListener("visibilitychange",update);update()
  const intersection=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(entries=>setVisible(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.3)),{threshold:[0,.3]}):null
  if(element.current&&intersection)intersection.observe(element.current)
  return()=>{observer.disconnect();intersection?.disconnect();media.removeEventListener("change",update);document.removeEventListener("visibilitychange",update)}
 },[])
 const permitted=canAnimateMascot({enabled,visible,pageVisible})
 const play=useCallback(()=>{
  if(!permitted||playing)return
  setPlaying(true);setLoaded(false)
  // If the image fails or the network is slow, return to the still.
  timer.current=window.setTimeout(stop,6500)
 },[permitted,playing,stop])
 useEffect(()=>{
  if(!permitted){stop();return}
  if(waveOnView&&!seen.current){seen.current=true;play()}
 },[permitted,play,stop,waveOnView])
 useEffect(()=>()=>{if(timer.current!==undefined)window.clearTimeout(timer.current)},[])
 const onLoad=()=>{
  if(!permitted){stop();return}
  if(timer.current!==undefined)window.clearTimeout(timer.current)
  setLoaded(true)
  // Eight 140ms animation frames; show no more than two full waves.
  timer.current=window.setTimeout(stop,2240)
 }
 return <div ref={element} className={s.livingPortrait+" "+className} data-living={loaded&&permitted} data-interactive={interactive&&enabled} data-speaking={speaking&&permitted}>
  <img className={s.livingStill} src={enabled&&waveOnView?STILL:fallback} alt="" width="160" height="160" decoding="async" loading="lazy" draggable={false}/>
  {playing&&permitted&&<img className={s.livingWave} src={WAVE} alt="" width="160" height="160" onLoad={onLoad} onError={stop} draggable={false}/>}
  {interactive&&enabled&&<button type="button" className={s.waveButton} onClick={play} aria-disabled={!permitted||playing} aria-label="Помахать мультяшному Даниилу">{playing?"Привет!":"Помахать"}</button>}
 </div>
}
