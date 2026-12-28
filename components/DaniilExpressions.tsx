"use client"
import {useEffect,useRef,useState} from "react"
import LivingDaniil from "./LivingDaniil"
import {expressions,expressionFor,type ExpressionId} from "./mascot-expressions.mjs"
import {mascotPose} from "./mascot-journey.mjs"
import s from "./DaniilGuide.module.css"

export default function DaniilExpressions(){
 const [open,setOpen]=useState(false),[choice,setChoice]=useState<ExpressionId>("hello"),[revision,setRevision]=useState(0)
 const [motion,setMotion]=useState(false)
 const [favorite,setFavorite]=useState<ExpressionId|null>(null)
 useEffect(()=>{try{const saved=localStorage.getItem("christinyou-daniil-favorite-expression");const match=expressions.find(item=>item.id===saved);if(match)setFavorite(match.id)}catch{}},[])
 const select=(id:ExpressionId)=>{setChoice(id);setRevision(n=>n+1)}
 const toggleFavorite=()=>{const next=favorite===choice?null:choice;setFavorite(next);try{if(next)localStorage.setItem("christinyou-daniil-favorite-expression",next);else localStorage.removeItem("christinyou-daniil-favorite-expression")}catch{}}
 const details=useRef<HTMLDetailsElement>(null)
 useEffect(()=>{
  const media=window.matchMedia("(prefers-reduced-motion: no-preference)")
  const update=()=>setMotion(media.matches&&document.documentElement.dataset.motion==="on")
  const observer=new MutationObserver(update);observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]})
  update();media.addEventListener("change",update)
  function show(){if(location.hash==="#daniil-expressions"){setOpen(true);requestAnimationFrame(()=>details.current?.scrollIntoView({block:"start"}))}}
  show();addEventListener("hashchange",show);return()=>{removeEventListener("hashchange",show);media.removeEventListener("change",update);observer.disconnect()}
 },[])
 const e=expressionFor(choice)
 const index=expressions.findIndex(item=>item.id===choice)
 return <details ref={details} id="daniil-expressions" className={s.adventure+" "+s.expressionPanel} open={open} onToggle={event=>setOpen(event.currentTarget.open)} data-no-sound>
  <summary className={s.adventureSummary}><span><strong>Живой Даниил</strong><small>Познакомься с его жестами и настроением</small></span><span className={s.adventureChevron} aria-hidden="true">⌄</span></summary>
  {open&&<div className={s.adventureBody}>
    <div className={s.expressionStage} data-expression={e.id}>
      <div className={s.expressionArt}><LivingDaniil fallback={mascotPose(e.image)} waveOnView={false} gesture={choice} gestureKey={revision}/></div>
      <div className={s.expressionCopy} aria-live="polite"><small>{e.label}</small><h3>{e.title}</h3><p>{e.text}</p>{motion?<button className={s.guideChip} type="button" onClick={()=>setRevision(n=>n+1)}>Повторить жест ↻</button>:<small>Статичная поза · движение отключено</small>}</div>
    </div>
    <div className={s.expressionChoices} aria-label="Выбери жест Даниила">{expressions.map(item=><button type="button" className={s.guideChip} key={item.id} aria-pressed={choice===item.id} onClick={()=>{setChoice(item.id);setRevision(n=>n+1)}}><strong>{item.label}</strong></button>)}</div>
    <div className={s.dialogueToolbar} style={{flexWrap:"wrap"}}><button type="button" className={s.guideChip} onClick={()=>select(expressions[(index+expressions.length-1)%expressions.length].id)}>← Предыдущий жест</button><button type="button" className={s.guideChip} onClick={()=>select(expressions[(index+1)%expressions.length].id)}>Следующий жест →</button><button type="button" className={s.guideChip} aria-pressed={favorite===choice} onClick={toggleFavorite}>{favorite===choice?"♥ Сохранён":"♡ Любимый жест"}</button>{favorite&&favorite!==choice&&<button type="button" className={s.guideChip} onClick={()=>select(favorite)}>Мой любимый жест</button>}</div>
    <small>Даниил меняет позы и реагирует на действия, когда анимация разрешена. В режиме без анимации и при системном ограничении движения остаются статичные позы и текст. Звук сам не включается.</small>
  </div>}
 </details>
}
