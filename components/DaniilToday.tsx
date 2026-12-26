"use client"

import {useEffect,useRef,useState} from "react"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {people} from "./activity-tools.mjs"
import {expressionForAnswer,expressionForMood,expressionForProgress,expressionFor,type ExpressionId} from "./mascot-expressions.mjs"
import {mascotPose} from "./mascot-journey.mjs"
import {COMPANION_KEY,COMPANION_EVENT,DAILY_KEY,cleanCompanion,companionMood,companionMoods,interests,localDay,dailyPlan,dailyQuestionIndex,dailyQuestionLinks,cleanDaily,completeDaily,type Companion,type DailyState} from "./mascot-daily.mjs"
import s from "./DaniilGuide.module.css"

export default function DaniilToday(){
 const [open,setOpen]=useState(false),[ready,setReady]=useState(false)
 const [prefs,setPrefs]=useState<Companion>(()=>cleanCompanion(null))
 const [day,setDay]=useState(""),[daily,setDaily]=useState<DailyState>(()=>cleanDaily(null,""))
 const [speaking,setSpeaking]=useState(false),[previewSpeaking,setPreviewSpeaking]=useState(false),[previewRevision,setPreviewRevision]=useState(0)
 const [response,setResponse]=useState<{id:ExpressionId;target:string;revision:number}|null>(null)
 const details=useRef<HTMLDetailsElement>(null)
 useEffect(()=>{
  function readPrefs(){try{setPrefs(cleanCompanion(JSON.parse(localStorage.getItem(COMPANION_KEY)||"null")))}catch{}}
  function refresh(){const date=localDay();setDay(date);try{setDaily(cleanDaily(JSON.parse(localStorage.getItem(DAILY_KEY)||"null"),date))}catch{setDaily(old=>cleanDaily(old,date))}}
  function show(){if(location.hash==="#daniil-today"){setOpen(true);requestAnimationFrame(()=>details.current?.scrollIntoView({block:"start"}))}}
  readPrefs();refresh();setReady(true);show()
  addEventListener("hashchange",show);addEventListener(COMPANION_EVENT,readPrefs)
  const sync=()=>{readPrefs();refresh()}
  addEventListener("storage",sync);addEventListener("focus",refresh)
  const timer=window.setInterval(refresh,60000)
  return()=>{removeEventListener("hashchange",show);removeEventListener(COMPANION_EVENT,readPrefs);removeEventListener("storage",sync);removeEventListener("focus",refresh);clearInterval(timer)}
 },[])
 function savePrefs(next:Companion){setPrefs(next);try{localStorage.setItem(COMPANION_KEY,JSON.stringify(next));dispatchEvent(new Event(COMPANION_EVENT))}catch{}}
 function react(id:ExpressionId,target:string){setResponse(old=>({id,target,revision:(old?.revision||0)+1}))}
 function saveDaily(next:DailyState){setDaily(next);try{localStorage.setItem(DAILY_KEY,JSON.stringify(next))}catch{}}
 const mood=companionMood(prefs),plan=dailyPlan(day,prefs),questionIndex=dailyQuestionIndex(day,people.length),question=people[questionIndex]
 const answered=question.choices.includes(daily.answer||""),correct=daily.answer===question.answer
 const count=daily.completed.length+Number(correct)
 const recommendation=plan[1]
 const prompt=count===3?"Здорово! Ты познакомился со всеми занятиями дня. Возвращайся, когда захочешь.":mood.greeting+" Сегодня предлагаю прочитать Слово, открыть интересный раздел и ответить на один вопрос."
 return <details ref={details} id="daniil-today" className={s.adventure+" "+s.today} open={open} onToggle={e=>setOpen(e.currentTarget.open)} data-no-sound>
  <summary className={s.adventureSummary}><span><strong>Сегодня с Даниилом</strong><small>{ready&&count===3?"Все занятия дня пройдены":ready&&count>0?count+" из 3 занятий":"Твой личный мини-маршрут"}</small></span><span className={s.adventureChevron} aria-hidden="true">⌄</span></summary>
  {open&&ready&&<div className={s.adventureBody}>
    <div className={s.todayScene} data-mood={prefs.mood}>
      <LivingDaniil fallback={mascotPose(count===3?6:prefs.mood==="calm"?4:prefs.mood==="energetic"?6:0)} waveOnView={false} speaking={speaking}/>
      <div><h3>{count===3?"Благодарю за компанию!":"Что откроем сегодня?"}</h3><p aria-live="polite">{prompt}</p><GuideVoice text={prompt} onSpeakingChange={setSpeaking} styleMood={prefs.mood}/></div>
    </div>
    <div className={s.adventureProgress}><progress value={count} max={3} aria-label="Занятия дня"/><span>{count}/3</span></div>
    <div className={s.todayTasks}>
     {[plan[0],recommendation].map(task=><div key={task.id} className={s.todayTask}><a href={task.href!}><img src={mascotPose(task.image)} alt="" width="44" height="44" loading="lazy"/><span>{task.label} →</span></a><label><input type="checkbox" checked={daily.completed.includes(task.id)} onChange={e=>{saveDaily(completeDaily(daily,day,task.id,e.target.checked));if(e.target.checked)react(expressionForProgress(daily.completed.length+1+Number(correct)===3),task.id)}}/> Готово</label>{response?.target===task.id&&daily.completed.includes(task.id)&&<div className={s.taskReaction}><LivingDaniil fallback={mascotPose(expressionFor(response.id).image)} waveOnView={false} gesture={response.id} gestureKey={response.revision}/><small role="status">{count===3?"Все занятия дня пройдены!":"Здорово! Ещё один шаг сделан."}</small></div>}</div>)}
    </div>
    <section className={s.todayQuiz} aria-labelledby="daniil-question">
      <small>Библейский вопрос дня</small><h3 id="daniil-question">{question.question}</h3>
      <div className={s.todayAnswers}>{question.choices.map(answer=><button type="button" className={s.guideChip} key={answer} aria-pressed={daily.answer===answer} disabled={correct} onClick={()=>{saveDaily({...daily,answer});react(expressionForAnswer(answer===question.answer),"quiz")}}>{answer}</button>)}</div>
      {answered&&<div className={s.quizReaction}><LivingDaniil fallback={mascotPose(expressionFor(expressionForAnswer(correct)).image)} waveOnView={false} gesture={response?.target==="quiz"&&response.id===expressionForAnswer(correct)?response.id:undefined} gestureKey={response?.revision}/><p role="status">{correct?"Верно! "+question.detail+" ("+question.ref+")":"Не беда, попробуй ещё раз. Подсказка: "+question.ref+"."}</p></div>}
      <a href={dailyQuestionLinks[questionIndex]}>Открыть главу Писания →</a>
    </section>
    <details className={s.settings}><summary>Настроить моего Даниила</summary>
     <p>Характер общения</p><div className={s.todayMoods}>{companionMoods.map(m=><button key={m.id} type="button" className={s.guideChip} aria-pressed={prefs.mood===m.id} onClick={()=>{setPreviewSpeaking(false);setPreviewRevision(n=>n+1);savePrefs({...prefs,mood:m.id})}}><strong>{m.label}</strong><small>{m.description}</small></button>)}</div>
     <div className={s.moodPreview} aria-label="Предпросмотр характера Даниила">
      <small>Так выглядит выбранный режим</small>
      <div className={s.moodPreviewStage} data-mood={mood.id} key={"stage-"+mood.id+"-"+previewRevision}>
       <LivingDaniil fallback={mascotPose(mood.previewImage)} waveOnView={false} speaking={previewSpeaking} gesture={expressionForMood(mood.id)} gestureKey={previewRevision}/>
       <div aria-live="polite"><strong>{mood.previewTitle}</strong><p>{mood.greeting}</p><small>{mood.description}</small></div>
      </div>
      <GuideVoice key={"voice-"+mood.id+"-"+previewRevision} text={mood.greeting} styleMood={prefs.mood} onSpeakingChange={setPreviewSpeaking} playLabel="▶ Послушать пример голоса" showSettings={false}/>
     </div>
     <p>Какие материалы предлагать?</p><div className={s.frequency}>{[{id:null,label:"Разное"},...interests].map(i=><button key={i.id||"all"} type="button" aria-pressed={prefs.interest===i.id} onClick={()=>{if(prefs.interest!==i.id)saveDaily(completeDaily(daily,day,"explore",false));savePrefs({...prefs,interest:i.id})}}>{i.label}</button>)}</div>
     <div className={s.recommendPreview} aria-live="polite"><small>Пример рекомендации</small><a href={recommendation.href!}>{recommendation.label} →</a></div>
     <small>Влияет на рекомендации, фразы и темп синтеза речи устройства. Настройки не меняют частоту автоматических приглашений.</small>
    </details>
    <small>Занятия обновляются по местной дате. Отметки и выбор материалов сохраняются только в браузере; это не оценка веры или духовного роста.</small>
  </div>}
 </details>
}
