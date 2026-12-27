"use client"
import {useEffect,useState} from "react"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {mascotPose} from "./mascot-journey.mjs"
import {cleanCompanion,companionMood,COMPANION_KEY,COMPANION_EVENT,type Companion} from "./mascot-daily.mjs"
import {expressionForMood,expressionForPose} from "./mascot-expressions.mjs"
import {type ActivityId,type Progress} from "./activity-tools.mjs"
import {PLAY_KEY,playStyles,cleanPlay,playRecommendation,type PlayPrefs} from "./play-world.mjs"
import s from "./PlayWorld.module.css"

export default function DaniilPlay({progress,onPlay}:{progress:Progress;onPlay:(id:ActivityId)=>void}){
 const [prefs,setPrefs]=useState<PlayPrefs>(()=>cleanPlay(null)),[companion,setCompanion]=useState<Companion>(()=>cleanCompanion(null))
 const [revision,setRevision]=useState(0),[speaking,setSpeaking]=useState(false),[problem,setProblem]=useState(false)
 useEffect(()=>{
  function read(){try{setPrefs(cleanPlay(JSON.parse(localStorage.getItem(PLAY_KEY)||"null")));setCompanion(cleanCompanion(JSON.parse(localStorage.getItem(COMPANION_KEY)||"null")))}catch{setProblem(true)}}
  read();addEventListener("storage",read);addEventListener(COMPANION_EVENT,read)
  return()=>{removeEventListener("storage",read);removeEventListener(COMPANION_EVENT,read)}
 },[])
 function choose(id:PlayPrefs["style"]){
  const next=cleanPlay({style:id});setPrefs(next);setRevision(n=>n+1)
  try{localStorage.setItem(PLAY_KEY,JSON.stringify(next));setProblem(false)}catch{setProblem(true)}
 }
 const rec=playRecommendation(prefs,progress),mood=companionMood(companion)
 const text=mood.greeting+" "+rec.text
 return <section id="daniil-play" className={s.card} aria-labelledby="daniil-play-title" data-no-sound data-play-focused>
  <div className={s.header}><div><h2 id="daniil-play-title">Твоё приключение с Даниилом</h2><p>Выбери, чем хочешь заняться. Я сразу покажу идею игры.</p></div><a href="/#daniil-today">Настроить характер Даниила →</a></div>
  <div className={s.styles} role="group" aria-label="Любимый формат игры">{playStyles.map(style=><button type="button" key={style.id} onClick={()=>choose(style.id)} aria-pressed={prefs.style===style.id}><strong>{style.label}</strong><small>{style.description}</small></button>)}</div>
  <div className={s.scene} data-mood={mood.id}>
   <LivingDaniil fallback={mascotPose(rec.image)} gesture={mood.id==="calm"?expressionForMood(mood.id):expressionForPose(rec.image)} gestureKey={revision+"-"+rec.title} speaking={speaking} waveOnView={false}/>
   <div aria-live="polite"><small>Моя рекомендация</small><h3>{rec.title}</h3><p>{text}</p>{rec.id?<button className={s.primary} type="button" onClick={()=>onPlay(rec.id!)}>Играть вместе →</button>:<a className={s.primary} href={rec.href}>Войти в сад →</a>}</div>
  </div>
  <GuideVoice text={text} styleMood={companion.mood} onSpeakingChange={setSpeaking} showSettings={false} playLabel="▶ Послушать Даниила"/>
  <HeroChallenge/>
  <small>{problem?"Не удалось прочитать или сохранить настройки в браузере.":"Выбранный формат и отметки игр учитываются только на этом устройстве. Все игры остаются доступны."}</small>
 </section>
}

const heroes=[
 {clue:"Бог поручил мне построить ковчег.",options:["Авраам","Ной","Моисей"],answer:1,hint:"Бытие 6:13–22",lesson:"Ной доверился Богу и исполнил Его поручение."},
 {clue:"Мои братья продали меня, но позднее я помог им во время голода.",options:["Иосиф","Давид","Илия"],answer:0,hint:"Бытие 45:1–8",lesson:"Иосиф простил братьев и увидел Божью заботу."},
 {clue:"Я осталась рядом с Ноеминью и пошла с ней в Вифлеем.",options:["Есфирь","Мария","Руфь"],answer:2,hint:"Руфь 1:15–18",lesson:"Верность и любовь Руфи проявились в её поступке."},
 {clue:"Я был рыбаком и стал одним из апостолов Иисуса.",options:["Павел","Пётр","Стефан"],answer:1,hint:"Матфея 4:18–20",lesson:"Иисус призвал Петра следовать за Ним."}
]
function HeroChallenge(){
 const [step,setStep]=useState(0),[choice,setChoice]=useState<number|null>(null),[hint,setHint]=useState(false)
 const finished=step===heroes.length,hero=heroes[Math.min(step,heroes.length-1)],correct=choice===hero.answer
 const gesture=finished||correct?"celebrate":choice!==null?"encourage":hint?"read":"discover"
 const line=finished?"Ты разгадал всех четырёх героев!":correct?hero.lesson:choice!==null?"Попробуй ещё раз. Я рядом!":hero.clue
 return <details style={{borderRadius:"28px 14px 28px 14px",border:"1px solid var(--line)",padding:"clamp(12px,3vw,20px)",background:"linear-gradient(130deg,color-mix(in srgb,var(--card),#9c91df 15%),var(--card))"}}>
  <summary style={{cursor:"pointer",fontWeight:700}}>Угадай библейского героя с Даниилом</summary>
  <div style={{marginTop:16}}>
   <div className={s.scene}><LivingDaniil fallback={mascotPose(finished||correct?6:choice!==null?3:hint?2:1)} gesture={gesture} gestureKey={step+":"+choice+":"+hint} waveOnView={false}/><div aria-live="polite"><small>{finished?"4 из 4 героев":"Герой "+(step+1)+" из "+heroes.length}</small><p>{line}</p></div></div>
   {!finished&&<><div className={s.styles} role="group" aria-label="Выбери героя">{hero.options.map((name,i)=><button type="button" key={name} onClick={()=>setChoice(i)} disabled={correct} aria-pressed={choice===i}>{name}</button>)}</div><button type="button" className={s.primary} onClick={()=>setHint(v=>!v)} aria-expanded={hint}>{hint?"Скрыть подсказку":"Подсказка из Писания"}</button>{hint&&<p>{hero.hint}</p>}{correct&&<button type="button" className={s.primary} onClick={()=>{setStep(n=>n+1);setChoice(null);setHint(false)}}>{step===heroes.length-1?"Завершить":"Следующий герой →"}</button>}</>}
   {finished&&<button type="button" className={s.primary} onClick={()=>{setStep(0);setChoice(null);setHint(false)}}>Сыграть снова</button>}
  </div>
 </details>
}
