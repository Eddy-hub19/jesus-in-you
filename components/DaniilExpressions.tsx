"use client"
import {useEffect,useRef,useState} from "react"
import LivingDaniil from "./LivingDaniil"
import {expressions,expressionFor,type ExpressionId} from "./mascot-expressions.mjs"
import {mascotPose} from "./mascot-journey.mjs"
import s from "./DaniilGuide.module.css"

const scenes:{id:string;label:string;steps:ExpressionId[]}[]=[{id:"welcome",label:"Радостная встреча",steps:["hello","encourage","celebrate"]},{id:"study",label:"Вместе исследуем",steps:["think","read","discover"]},{id:"peace",label:"Минута поддержки",steps:["encourage","quiet","hello"]}]
export default function DaniilExpressions(){
 const [open,setOpen]=useState(false),[choice,setChoice]=useState<ExpressionId>("hello"),[revision,setRevision]=useState(0)
 const [motion,setMotion]=useState(false)
 const [scene,setScene]=useState<string|null>(null),[step,setStep]=useState(0),[playing,setPlaying]=useState(false)
 const currentScene=scenes.find(item=>item.id===scene)
 const [favorite,setFavorite]=useState<ExpressionId|null>(null)
 useEffect(()=>{try{const saved=localStorage.getItem("christinyou-daniil-favorite-expression");const match=expressions.find(item=>item.id===saved);if(match)setFavorite(match.id)}catch{}},[])
 const select=(id:ExpressionId)=>{setPlaying(false);setScene(null);setChoice(id);setRevision(n=>n+1)}
 const chooseScene=(id:string)=>{const item=scenes.find(s=>s.id===id);if(!item)return;setScene(id);setStep(0);setChoice(item.steps[0]);setRevision(n=>n+1);setPlaying(motion)}
 const advance=()=>{if(!currentScene)return;const next=step+1;if(next>=currentScene.steps.length){setPlaying(false);return}setStep(next);setChoice(currentScene.steps[next]);setRevision(n=>n+1)}
 useEffect(()=>{if(!playing||!motion||!open||!currentScene)return;const timer=window.setTimeout(()=>{if(document.hidden){setPlaying(false);return}const next=step+1;if(next>=currentScene.steps.length){setPlaying(false);return}setStep(next);setChoice(currentScene.steps[next]);setRevision(n=>n+1)},3500);return()=>clearTimeout(timer)},[playing,motion,open,currentScene,step])
 useEffect(()=>{if(!motion||!open)setPlaying(false)},[motion,open])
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
    <div className={s.expressionChoices} aria-label="Выбери жест Даниила">{expressions.map(item=><button type="button" className={s.guideChip} key={item.id} aria-pressed={choice===item.id} onClick={()=>select(item.id)}><strong>{item.label}</strong></button>)}</div>
    <div className={s.dialogueToolbar} style={{flexWrap:"wrap"}}><button type="button" className={s.guideChip} onClick={()=>select(expressions[(index+expressions.length-1)%expressions.length].id)}>← Предыдущий жест</button><button type="button" className={s.guideChip} onClick={()=>select(expressions[(index+1)%expressions.length].id)}>Следующий жест →</button><button type="button" className={s.guideChip} aria-pressed={favorite===choice} onClick={toggleFavorite}>{favorite===choice?"♥ Сохранён":"♡ Любимый жест"}</button>{favorite&&favorite!==choice&&<button type="button" className={s.guideChip} onClick={()=>select(favorite)}>Мой любимый жест</button>}</div>
    <section aria-label="Сценки Даниила" style={{display:"grid",gap:10,padding:12,border:"1px solid var(--line)",borderRadius:18}}><h3 style={{margin:0}}>Маленькие сценки</h3><div className={s.expressionChoices}>{scenes.map(item=><button type="button" className={s.guideChip} key={item.id} aria-pressed={scene===item.id} onClick={()=>chooseScene(item.id)}>{item.label}</button>)}</div>{currentScene&&<><progress value={step+1} max={currentScene.steps.length} aria-label="Этап сценки"/><small role="status">{step+1} из {currentScene.steps.length}: {expressionFor(choice).label}</small><div className={s.dialogueToolbar}><button type="button" className={s.guideChip} disabled={step+1===currentScene.steps.length} onClick={()=>{setPlaying(false);advance()}}>Следующая поза →</button>{playing&&<button type="button" className={s.guideChip} onClick={()=>setPlaying(false)}>Остановить</button>}<button type="button" className={s.guideChip} onClick={()=>chooseScene(currentScene.id)}>Заново</button></div></>}<small>Три последовательности жестов; без движения можно переключать позы вручную.</small></section>
    <small>Даниил меняет позы и реагирует на действия, когда анимация разрешена. В режиме без анимации и при системном ограничении движения остаются статичные позы и текст. Звук сам не включается.</small>
  </div>}
 </details>
}
