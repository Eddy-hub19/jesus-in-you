"use client"
import {useState,useRef} from "react"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {mascotPose} from "./mascot-journey.mjs"
import {parables,parableAnswer} from "./play-world.mjs"
import s from "./ActivityHub.module.css"
import w from "./PlayWorld.module.css"
const routes = [
 {id:"all",label:"Все притчи",ids:[] as string[]},
 {id:"mercy",label:"Милость и возвращение",ids:["sheep","father","samaritan","coin"]},
 {id:"kingdom",label:"Царство Божие",ids:["seed","treasure","mustard","pearl"]},
 {id:"action",label:"Вера и поступки",ids:["house","two-sons"]},
 {id:"mix",label:"Путешествие-сюрприз",ids:[]},
]
export default function ParableGame({done}:{done:(id:"parable")=>void}){
 const [index,setIndex]=useState(0),[answer,setAnswer]=useState(""),[score,setScore]=useState(0),[hint,setHint]=useState(false),[finished,setFinished]=useState(false),[speaking,setSpeaking]=useState(false)
 const [review,setReview]=useState<Record<string,string>>({})
 const [route,setRoute]=useState("all")
 const [challengeIds,setChallengeIds]=useState<string[]>([])
 const questions=route==="all"?parables:route==="mix"||route==="review"?challengeIds.flatMap(id=>parables.filter(item=>item.id===id)):parables.filter(item=>routes.find(r=>r.id===route)?.ids.includes(item.id))
 function newMix(){const ids=parables.map(item=>item.id);for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}return ids.slice(0,4)}
 const heading=useRef<HTMLHeadingElement>(null)
 const q=questions[index],result=parableAnswer(q.id,answer)
 const mistakes=questions.filter(item=>review[item.id]&&review[item.id]!==item.answer).map(item=>item.id)
 const text=finished?"Мы прошли выбранный маршрут! Спасибо за игру. Можно снова открыть их в Библии.":result?(result.correct?"Отлично! ":"Не страшно. Правильный ответ: "+result.answer+". ")+result.detail:q.question
 function next(){
  if(!result)return
  if(index===questions.length-1){setFinished(true);if(route==="all")done("parable")}
  else{setIndex(n=>n+1);setAnswer("");setHint(false)}
  requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}))
 }
 function restart(){setIndex(0);setAnswer("");setScore(0);setHint(false);setFinished(false);setReview({});requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}))}
 return <div className={s.detective} data-no-sound>
  <label>Тематический маршрут
   <select value={route} onChange={e=>{const value=e.target.value;if(value==="mix")setChallengeIds(newMix());setRoute(value);restart()}} aria-describedby="parable-route-help">{routes.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}{route==="review"&&<option value="review">Повторение ошибок</option>}</select>
  </label>
  <small id="parable-route-help">Смена маршрута начинает новую игру. Для отметки общего прохождения выбери все притчи.</small>
  <div className={s.detectiveTop}><span>{finished?"Все задания пройдены":("Притча "+(index+1)+" из "+questions.length)}</span><progress max={questions.length} value={finished?questions.length:index+Number(!!result)} aria-label="Прогресс игры"/></div>
  <div className={w.scene}><LivingDaniil fallback={mascotPose(finished||result?.correct?6:result?3:4)} waveOnView={false} gesture={finished||result?.correct?"celebrate":result?"encourage":"think"} gestureKey={index+"-"+(finished?"finish":answer)} speaking={speaking}/><div><h3 ref={heading} tabIndex={-1}>{finished?"Мы справились!":q.question}</h3><p>{finished?text:result?text:"Попробуй вспомнить историю. Можно открыть подсказку."}</p></div></div>
  {finished?<><p>Верных ответов: {score} из {questions.length}. Это результат игры, не оценка веры.</p><details><summary>Разобрать ответы вместе с Даниилом</summary><ol>{questions.map(item=>{const chosen=review[item.id];const r=chosen?parableAnswer(item.id,chosen):null;return <li key={item.id}><p><strong>{item.question}</strong></p><p>{r?.correct?"Верно":"Стоит повторить"} · Твой ответ: {chosen||"—"}</p>{!r?.correct&&<p>Правильный ответ: {item.answer}</p>}{r&&<p>{r.detail}</p>}<a className={w.link} href={item.href} target="_blank" rel="noopener noreferrer">Читать {item.ref} ↗</a></li>})}</ol></details>{mistakes.length>0&&<button type="button" onClick={()=>{setChallengeIds(mistakes);setRoute("review");restart()}}>Повторить задания ({mistakes.length})</button>}<button type="button" onClick={()=>{if(route==="mix")setChallengeIds(newMix());restart()}}>{route==="mix"?"Новое путешествие":"Играть ещё раз"}</button></>:<>
    <div className={s.options}>{q.choices.map(c=><button key={c} disabled={!!result} className={result?(c===q.answer?s.correct:c===answer?s.incorrect:""):""} onClick={()=>{if(result)return;const r=parableAnswer(q.id,c);if(!r)return;setAnswer(c);setReview(prev=>({...prev,[q.id]:c}));if(r.correct)setScore(n=>n+1)}}>{c}</button>)}</div>
    {!result&&<button type="button" aria-expanded={hint} onClick={()=>setHint(x=>!x)}>{hint?"Скрыть подсказку":"Подсказка Даниила"}</button>}
    {hint&&!result&&<p role="status">{q.hint}</p>}
    <a className={w.link} href={q.href} target="_blank" rel="noopener noreferrer">Открыть {q.ref} ↗ (новая вкладка)</a>
    {result&&<div className={s.feedback} role="status"><strong>{result.correct?"Верный ответ!":"Ответ: "+result.answer}</strong><p>{result.detail}</p><button type="button" onClick={next}>{index===questions.length-1?"Завершить игру":"Следующая притча →"}</button></div>}
  </>}
  <GuideVoice text={text} onSpeakingChange={setSpeaking} showSettings={false} playLabel="▶ Послушать Даниила"/>
  <small>Вопросы и объяснения — краткий пересказ указанных отрывков Писания. Открой сам текст, чтобы прочитать в контексте.</small>
 </div>
}
