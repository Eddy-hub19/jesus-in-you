"use client"




import {useCallback,useEffect,useRef,useState} from "react"
import {canAnimateMascot} from "./mascot-journey.mjs"
import {expressionFor,shouldPlayExpression,type ExpressionId} from "./mascot-expressions.mjs"
import s from "./DaniilGuide.module.css"




const roleGestures={teacher:"read",prayer:"quiet",artist:"discover",garden:"hello"} as const
export type DaniilRole=keyof typeof roleGestures
const greetings: {id:ExpressionId;label:string;feedback:string}[]=[
 {id:"hello",label:"Помахать",feedback:"Привет!"},
 {id:"encourage",label:"Ободри меня",feedback:"Ты не один!"},
 {id:"think",label:"Поразмышлять",feedback:"Думаю…"},
 {id:"celebrate",label:"Порадоваться",feedback:"Ура!"},
 {id:"read",label:"Почитать вместе",feedback:"Откроем Писание вместе!"},
 {id:"quiet",label:"Побыть в тишине",feedback:"Можно побыть в тишине."},
 {id:"discover",label:"Исследовать",feedback:"Давай откроем что-то новое!"},
]
const MOTION_QUERY="(prefers-reduced-motion: no-preference)"
// GIF assets are requested only after the portrait is visible and motion is allowed.
// Every gesture is finite; text and the selected original pose also work without motion.
export default function LivingDaniil({fallback,interactive=false,speaking=false,waveOnView=true,className="",gesture,gestureKey=0,journeyPortrait=false,supportPortrait=false,rolePortrait}:{fallback:string;interactive?:boolean;speaking?:boolean;waveOnView?:boolean;className?:string;gesture?:ExpressionId;gestureKey?:number|string;journeyPortrait?:boolean;supportPortrait?:boolean;rolePortrait?:DaniilRole}){
 const element=useRef<HTMLDivElement>(null)
 const [enabled,setEnabled]=useState(false),[visible,setVisible]=useState(false),[pageVisible,setPageVisible]=useState(false)
 const [motion,setMotion]=useState<{id:ExpressionId;sequence:number}|null>(null),[loaded,setLoaded]=useState(false)
 const [greetingIndex,setGreetingIndex]=useState(0)
 const greeting=greetings[greetingIndex]
 const [chosen,setChosen]=useState<ExpressionId|null>(null)
 const [feedback,setFeedback]=useState("")
 const seen=useRef<string|null>(null),timer=useRef<number|undefined>(undefined),sequence=useRef(0)
 const stop=useCallback(()=>{if(timer.current!==undefined)window.clearTimeout(timer.current);timer.current=undefined;setMotion(null);setLoaded(false)},[])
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
 const active=permitted&&!speaking?motion:null
 const base=active?expressionFor(active.id):null
 const useSupport=supportPortrait||journeyPortrait
 const roleGesture=rolePortrait?roleGestures[rolePortrait]:undefined
 const data=base&&rolePortrait&&active?.id===roleGesture?{...base,asset:`/img/daniil-role-${rolePortrait}.gif`,duration:1440}:base&&useSupport&&active?.id==="encourage"?{...base,asset:"/img/daniil-support-heart.gif",duration:1440}:base&&journeyPortrait&&active?.id==="discover"?{...base,asset:"/img/daniil-map.gif",duration:1600}:base
 const play=useCallback((id:ExpressionId)=>{
  if(!permitted||speaking)return
  if(timer.current!==undefined)window.clearTimeout(timer.current)
  setLoaded(false);setMotion({id,sequence:++sequence.current})
  const e=expressionFor(id)
  timer.current=window.setTimeout(stop,e.asset||roleGesture===id?6500:e.duration)
 },[permitted,speaking,stop,roleGesture])
 const choose=(id:ExpressionId,label:string)=>{setChosen(id);setFeedback(label);play(id)}
 const desired=gesture||roleGesture||(waveOnView?"hello":null)
 const pose=interactive&&chosen?chosen:desired
 const portrait=rolePortrait&&pose===roleGesture?`/img/daniil-role-${rolePortrait}-still.webp`:pose==="read"?"/img/daniil-reading-still.webp":pose==="discover"?(journeyPortrait?"/img/daniil-map-still.webp":"/img/daniil-discover-still.webp"):pose==="think"?"/img/daniil-thinking-still.webp":pose==="encourage"?(useSupport?"/img/daniil-support-heart-still.webp":"/img/daniil-encourage-still.webp"):pose==="quiet"?"/img/daniil-quiet-still.webp":fallback
 const token=desired?desired+":"+(rolePortrait||"classic")+":"+gestureKey:null
 useEffect(()=>{
  if(!permitted||speaking){stop();return}
  if(desired&&shouldPlayExpression({permitted,speaking,token,seen:seen.current})){
   seen.current=token;play(desired)
  }
 },[permitted,speaking,desired,token,play,stop])
 useEffect(()=>()=>{if(timer.current!==undefined)window.clearTimeout(timer.current)},[])
 const onLoad=()=>{
  if(!active||!data){stop();return}
  if(timer.current!==undefined)window.clearTimeout(timer.current)
  setLoaded(true);timer.current=window.setTimeout(stop,data.duration)
 }
 return <div ref={element} className={s.livingPortrait+" "+className} data-living={!!(loaded&&data?.asset)} data-interactive={interactive} data-speaking={speaking&&permitted} data-reaction={active?.id||undefined}>
  <img key={data&&!data.asset?active?.sequence:"still"} className={s.livingStill} src={portrait} alt="" width="160" height="160" decoding="async" loading="lazy" draggable={false}/>
  {data?.asset&&active&&<img key={active.sequence} className={s.livingWave} src={data.asset} alt="" width="160" height="160" onLoad={onLoad} onError={stop} draggable={false}/>}
  {active?.id==="celebrate"&&<span className={s.joySparkles} aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i></span>}
  {interactive&&<button type="button" className={s.waveButton} onClick={()=>{choose(greeting.id,greeting.feedback);setGreetingIndex(i=>(i+1)%greetings.length)}} title={feedback||"Выбери следующую реакцию Даниила"} disabled={!!active||speaking} aria-label={greetingIndex===0?"Помахать мультяшному Даниилу":greeting.label}>{active?(greetings.find(g=>g.id===active.id)?.feedback||"Даниил") :greeting.label}</button>}
  {interactive&&<span role="status" aria-live="polite" style={{position:"absolute",width:1,height:1,overflow:"hidden",clipPath:"inset(50%)"}}>{feedback}</span>}
 </div>
}
