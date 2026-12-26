"use client"

import {useEffect,useRef,useState} from "react"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {mascotPose} from "./mascot-journey.mjs"
import {QUEST_KEY,quests,questById,cleanQuests,startQuest,pauseQuest,resetQuest,answerQuest,completedQuestCount,type QuestState} from "./mascot-quests.mjs"
import g from "./DaniilGuide.module.css"
import s from "./DaniilQuests.module.css"

type Reaction={questId:string;stepId:string;kind:"wrong"|"success";text:string;revision:number}

export default function DaniilQuests(){
 const [open,setOpen]=useState(false),[ready,setReady]=useState(false)
 const [state,setState]=useState<QuestState>(()=>cleanQuests(null))
 const [selection,setSelection]=useState(quests[0].id),[reaction,setReaction]=useState<Reaction|null>(null)
 const [speaking,setSpeaking]=useState(false),[hint,setHint]=useState(false),[storageFailed,setStorageFailed]=useState(false)
 const details=useRef<HTMLDetailsElement>(null),revision=useRef(0),stateRef=useRef(state),heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{
  function read(){
   try{const saved=cleanQuests(JSON.parse(localStorage.getItem(QUEST_KEY)||"null"));stateRef.current=saved;setState(saved);if(saved.active)setSelection(saved.active);setReaction(null);setHint(false)}
   catch{setStorageFailed(true)}
  }
  function show(){if(location.hash==="#daniil-quests"){setOpen(true);requestAnimationFrame(()=>details.current?.scrollIntoView({block:"start"}))}}
  function sync(e:StorageEvent){if(e.key===QUEST_KEY||e.key===null)read()}
  read();setReady(true);show()
  addEventListener("hashchange",show);addEventListener("storage",sync)
  return()=>{removeEventListener("hashchange",show);removeEventListener("storage",sync)}
 },[])
 function save(next:QuestState){
  stateRef.current=next;setState(next)
  try{localStorage.setItem(QUEST_KEY,JSON.stringify(next));setStorageFailed(false)}catch{setStorageFailed(true)}
 }
 function clearReaction(){setReaction(null);setHint(false);setSpeaking(false)}
 function focusStage(){requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}))}
 const chosen=questById(selection)||quests[0],active=questById(state.active)
 const count=active?(state.progress[active.id]||0):0
 const shownReaction=reaction?.questId===active?.id?reaction:null
 const step=active?.steps.find(st=>st.id===shownReaction?.stepId)||active?.steps[count]
 const complete=!!active&&count===active.steps.length&&!shownReaction
 const finished=completedQuestCount(state)
 const message=shownReaction?.text||(complete?"Спасибо, что прошёл этот квест вместе со мной! Выбирай новый, когда захочешь.":step?.prompt||"Выбери любое приключение. Я буду рядом на каждом шаге.")
 const gesture=shownReaction?.kind==="success"||complete?"celebrate":shownReaction?.kind==="wrong"?"encourage":"hello"
 function answer(id:string){
  if(!active||!step||shownReaction?.kind==="success")return
  const result=answerQuest(stateRef.current,active.id,step.id,id)
  if(result.kind==="invalid")return
  if(result.kind==="success")save(result.state)
  setReaction({questId:active.id,stepId:step.id,kind:result.kind,text:result.feedback,revision:++revision.current})
  setHint(false)
 }
 return <details ref={details} id="daniil-quests" className={g.adventure+" "+s.quests} open={open} onToggle={e=>setOpen(e.currentTarget.open)} data-no-sound>
  <summary className={g.adventureSummary}><span><strong>Мини-квесты с Даниилом</strong><small>{ready&&finished?finished+" из "+quests.length+" квестов завершено":"Играй, исследуй и твори вместе"}</small></span><span className={g.adventureChevron} aria-hidden="true">⌄</span></summary>
  {open&&ready&&<div className={g.adventureBody}>
    <div className={s.chooser} role="group" aria-label="Выбери квест">
      {quests.map(q=><button key={q.id} type="button" className={s.choice} aria-pressed={chosen.id===q.id} onClick={()=>setSelection(q.id)}><img src={mascotPose(q.image)} alt="" width="56" height="56" loading="lazy"/><span><strong>{q.title}</strong><small>{state.progress[q.id]||0} из {q.steps.length} шагов{active?.id===q.id?" · активен":""}</small></span></button>)}
    </div>
    <div className={s.preview}>
      <div aria-live="polite"><small>Предпросмотр квеста</small><h3>{chosen.title}</h3><p>{chosen.description}</p><ol>{chosen.steps.map((st,i)=><li key={st.id}>{(state.progress[chosen.id]||0)>i?"✓ ":""}{st.title}</li>)}</ol></div>
      <button type="button" className={g.adventurePrimary} onClick={()=>{clearReaction();save(startQuest(stateRef.current,chosen.id));focusStage()}}>{state.progress[chosen.id]===chosen.steps.length?"Посмотреть итог":state.progress[chosen.id]?"Продолжить квест":"Начать квест"}</button>
    </div>
    {active&&<section aria-label="Текущий квест" className={s.stage}>
      <div className={s.stageTop}><strong>{active.title}</strong><button type="button" className={s.secondary} onClick={()=>{clearReaction();save(pauseQuest(stateRef.current))}}>На паузу</button></div>
      <div className={g.adventureProgress}><progress value={count} max={active.steps.length} aria-label="Прогресс квеста"/><span>{count}/{active.steps.length}</span></div>
      <div className={s.scene}>
        <LivingDaniil fallback={mascotPose(gesture==="celebrate"?6:gesture==="encourage"?3:active.image)} gesture={gesture} gestureKey={shownReaction?.revision||active.id+"-"+count} waveOnView={false} speaking={speaking}/>
        <div><small>{complete?"Квест завершён":step?"Шаг "+(active.steps.indexOf(step)+1)+" из "+active.steps.length:""}</small><h3 ref={heading} tabIndex={-1}>{complete?"Мы справились!":step?.title}</h3><p>{complete?message:step?.prompt}</p></div>
      </div>
      {step&&!complete&&<>
        {step.kind==="choice"&&<small>Выбери любую идею. Ответ не публикуется и не сохраняется.</small>}
        {step.options&&<div className={s.answers}>{step.options.map(option=><button key={option.id} type="button" className={s.secondary} disabled={shownReaction?.kind==="success"} onClick={()=>answer(option.id)}>{option.label}</button>)}</div>}
        {step.href&&<a className={s.reference} href={step.href} target="_blank" rel="noopener noreferrer">{step.linkLabel||("Прочитать "+step.ref)} ↗ <small>(новая вкладка)</small></a>}
        {step.kind==="task"&&!shownReaction&&<button type="button" className={g.adventurePrimary} onClick={()=>answer("done")}>Задание выполнено</button>}
        {step.kind==="quiz"&&shownReaction?.kind!=="success"&&<><button type="button" className={s.secondary} aria-expanded={hint} onClick={()=>setHint(x=>!x)}>{hint?"Скрыть подсказку":"Подсказка"}</button>{hint&&<p role="status">{step.hint}</p>}</>}
        {shownReaction&&<div className={s.feedback} role="status"><strong>{shownReaction.kind==="success"?"Здорово!":"Попробуем ещё раз?"}</strong><p>{shownReaction.text}</p></div>}
        {shownReaction?.kind==="success"&&<button type="button" className={g.adventurePrimary} onClick={()=>{clearReaction();focusStage()}}>{count===active.steps.length?"Завершить квест":"Следующий шаг"} →</button>}
      </>}
      <GuideVoice text={message} onSpeakingChange={setSpeaking} showSettings={false} playLabel="▶ Послушать Даниила"/>
      {complete&&<button type="button" className={s.secondary} onClick={()=>{clearReaction();save(resetQuest(stateRef.current,active.id));focusStage()}}>Пройти этот квест заново</button>}
    </section>}
    <small>{storageFailed?"Браузер не смог сохранить прогресс. Он доступен до обновления страницы.":"Прогресс сохраняется в этом браузере без аккаунта. Квесты — для знакомства и практики, не оценка веры или духовного роста."}</small>
  </div>}
 </details>
}
