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
 const [week,setWeek]=useState<Record<string,number>>({})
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
 useEffect(()=>{if(!ready||!day)return;try{const raw=JSON.parse(localStorage.getItem(DAILY_KEY+"-week")||"{}");const entries=Object.entries(raw&&typeof raw==="object"?raw:{}).filter(([date,value])=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&typeof value==="number"&&Number.isInteger(value)&&value>=0&&value<=3);const next=Object.fromEntries([...entries.filter(([date])=>date!==day),[day,count]].sort((a,b)=>String(b[0]).localeCompare(String(a[0]))).slice(0,7)) as Record<string,number>;setWeek(next);localStorage.setItem(DAILY_KEY+"-week",JSON.stringify(next))}catch{}},[ready,day,count])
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
    <section className={s.todayQuiz} aria-label="Моя неделя"><h3>Моя неделя</h3><div style={{display:"grid",gridTemplateColumns:"repeat(7,minmax(0,1fr))",gap:4}}>{Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const date=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");const n=week[date]||0;return <div key={date} style={{textAlign:"center",display:"grid",gap:4,fontSize:".7rem"}}><span>{d.toLocaleDateString("ru",{weekday:"short"})}</span><div aria-label={date+": "+n+" из 3"} style={{height:32,border:"1px solid var(--line)",borderRadius:8,background:"var(--bg)",display:"flex",alignItems:"end",overflow:"hidden"}}><span style={{width:"100%",height:(n/3*100)+"%",background:"var(--accent)"}}/></div><span>{n}/3</span></div>})}</div><small>Твои отметки за последние семь дней. Без соревнования и оценок.</small></section>
    <PersonalJourney/>
    <PersonalCorner/>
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

const journeys=[{id:"scripture",label:"Углубиться в Писание",steps:["Выбери главу и прочитай не спеша","Отметь одну мысль, которая особенно важна","Посмотри контекст и соседние главы","Подумай, как применить прочитанное сегодня"],href:"/bible"},{id:"prayer",label:"Время молитвы",steps:["Найди спокойное место","Поблагодари Бога за то, что есть сегодня","Расскажи Ему о том, что на сердце","Помолись за другого человека"],href:"/bible"},{id:"service",label:"Любовь в действии",steps:["Вспомни человека, которому нужна поддержка","Спроси, чем можешь помочь","Сделай один посильный добрый поступок","Найди время поблагодарить Бога"],href:"/activities?view=garden"}] as const
const JOURNEY_KEY="christinyou-personal-journey-v1"
function PersonalJourney(){
 const [selected,setSelected]=useState<string>(journeys[0].id),[completed,setCompleted]=useState<Record<string,number[]>>({}),[loaded,setLoaded]=useState(false),[notice,setNotice]=useState("")
 useEffect(()=>{try{const raw=JSON.parse(localStorage.getItem(JOURNEY_KEY)||"{}");if(journeys.some(j=>j.id===raw.selected))setSelected(raw.selected);const clean:Record<string,number[]>={};for(const j of journeys){const values=raw.completed?.[j.id];if(Array.isArray(values))clean[j.id]=[...new Set<number>(values.filter((n:unknown):n is number=>typeof n==="number"&&Number.isInteger(n)&&n>=0&&n<j.steps.length))]}setCompleted(clean)}catch{}setLoaded(true)},[])
 const route=journeys.find(j=>j.id===selected)||journeys[0],done=completed[route.id]||[]
 function save(id:string,next:Record<string,number[]>){setSelected(id);setCompleted(next);try{localStorage.setItem(JOURNEY_KEY,JSON.stringify({selected:id,completed:next}));setNotice("")}catch{setNotice("Не удалось сохранить отметки в браузере.")}}
 return <details className={s.settings}><summary>Мой личный маршрут</summary><p>Выбери направление и проходи его в своём темпе. Это не оценка твоей веры.</p><div className={s.todayAnswers}>{journeys.map(j=><button type="button" className={s.guideChip} key={j.id} disabled={!loaded} aria-pressed={route.id===j.id} onClick={()=>save(j.id,completed)}>{j.label}</button>)}</div><div className={s.adventureProgress}><progress value={done.length} max={route.steps.length} aria-label="Шаги личного маршрута"/><span>{done.length}/{route.steps.length}</span></div><div style={{display:"grid",gap:10}}>{route.steps.map((step,i)=><label key={step} style={{display:"flex",gap:10,alignItems:"center",padding:10,border:"1px solid var(--line)",borderRadius:12}}><input type="checkbox" disabled={!loaded} checked={done.includes(i)} onChange={e=>save(route.id,{...completed,[route.id]:e.target.checked?[...done,i]:done.filter(n=>n!==i)})}/>{step}</label>)}</div><p role="status">{notice|| (done.length===route.steps.length?"Маршрут завершён. Ты можешь начать снова или выбрать другое направление.":"Отметки остаются только в этом браузере.")}</p><div className={s.todayAnswers}><a href={route.href}>{route.id==="service"?"Открыть сад добра":"Открыть Библию"} →</a><button type="button" className={s.guideChip} disabled={!loaded||!done.length} onClick={()=>save(route.id,{...completed,[route.id]:[]})}>Начать маршрут заново</button></div></details>
}

const cornerLinks=[{id:"bible",label:"Библия",href:"/bible"},{id:"word",label:"Слово дня",href:"/word"},{id:"plans",label:"Планы чтения",href:"/reading-plans"},{id:"prayer",label:"Молитвенные нужды",href:"/questions#prayers"},{id:"games",label:"Библейские игры",href:"/activities#daniil-play"},{id:"garden",label:"Сад добрых дел",href:"/activities?view=garden"},{id:"school",label:"Школа",href:"/academy?section=programs"},{id:"community",label:"Моё пространство",href:"/account?view=feed"},{id:"books",label:"Книги",href:"/books"},{id:"media",label:"Медиа",href:"/media"}] as const
const CORNER_KEY="christinyou-personal-corner-v45"
const defaultPins=["bible","word","prayer"]
function PersonalCorner(){
 const [pins,setPins]=useState<string[]>(defaultPins),[compact,setCompact]=useState(false),[editing,setEditing]=useState(false),[ready,setReady]=useState(false),[notice,setNotice]=useState("")
 useEffect(()=>{try{const raw=JSON.parse(localStorage.getItem(CORNER_KEY)||"null");if(raw&&Array.isArray(raw.pins))setPins([...new Set<string>(raw.pins.filter((id:unknown):id is string=>typeof id==="string"&&cornerLinks.some(link=>link.id===id)))].slice(0,6));if(raw?.compact===true)setCompact(true)}catch{}setReady(true)},[])
 function save(next:string[],small=compact){setPins(next);setCompact(small);try{localStorage.setItem(CORNER_KEY,JSON.stringify({pins:next,compact:small}));setNotice("")}catch{setNotice("Настройки не удалось сохранить в браузере.")}}
 function move(index:number,offset:number){const target=index+offset;if(target<0||target>=pins.length)return;const next=[...pins];[next[index],next[target]]=[next[target],next[index]];save(next)}
 return <section className={s.todayQuiz} aria-label="Мой уголок"><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap"}}><h3>Мой уголок</h3><button type="button" className={s.guideChip} aria-expanded={editing} disabled={!ready} onClick={()=>setEditing(v=>!v)}>{editing?"Готово":"Настроить"}</button></div><p>Любимые разделы всегда рядом. Выбери до шести и расположи их как удобно.</p><div style={{display:"grid",gridTemplateColumns:compact?"repeat(auto-fit,minmax(min(100%,130px),1fr))":"1fr",gap:8}}>{pins.map((id,i)=>{const link=cornerLinks.find(l=>l.id===id);if(!link)return null;return <div key={id} style={{display:"flex",flexWrap:"wrap",gap:6,alignItems:"center",border:"1px solid var(--line)",borderRadius:12,padding:10}}><a style={{flex:1,minWidth:0,overflowWrap:"anywhere"}} href={link.href}>{link.label} →</a>{editing&&<><button type="button" className={s.guideChip} disabled={i===0} aria-label={"Поднять: "+link.label} onClick={()=>move(i,-1)}>↑</button><button type="button" className={s.guideChip} disabled={i===pins.length-1} aria-label={"Опустить: "+link.label} onClick={()=>move(i,1)}>↓</button><button type="button" className={s.guideChip} aria-label={"Убрать: "+link.label} onClick={()=>save(pins.filter(p=>p!==id))}>×</button></>}</div>})}{!pins.length&&<p>Пока нет закреплённых разделов. Нажми «Настроить», чтобы добавить.</p>}</div>{editing&&<><div className={s.todayAnswers}>{cornerLinks.filter(l=>!pins.includes(l.id)).map(l=><button className={s.guideChip} type="button" key={l.id} disabled={pins.length>=6} onClick={()=>save([...pins,l.id])}>+ {l.label}</button>)}</div><div className={s.todayAnswers}><button type="button" className={s.guideChip} aria-pressed={compact} onClick={()=>save(pins,!compact)}>Компактная сетка</button><button type="button" className={s.guideChip} onClick={()=>save([...defaultPins],false)}>Вернуть исходное меню</button></div></>}<small role="status">{notice||"Закреплено "+pins.length+" из 6. Настройки остаются в этом браузере."}</small></section>
}
