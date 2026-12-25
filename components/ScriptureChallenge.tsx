"use client"
import {useState} from "react"
import {questionsFor,answerScripture} from "./scripture-challenges.mjs"
import {mascotPose} from "./mascot-journey.mjs"
import s from "./ActivityHub.module.css"

export default function ScriptureChallenge({mode,done}:{mode:"reference"|"speaker";done:(mode:"reference"|"speaker")=>void}){
 const questions=questionsFor(mode)
 const [index,setIndex]=useState(0),[choice,setChoice]=useState(""),[score,setScore]=useState(0),[finished,setFinished]=useState(false)
 const q=questions[index],result=answerScripture(q,choice)
 const restart=()=>{setIndex(0);setChoice("");setScore(0);setFinished(false)}
 return <div className={s.detective} data-no-sound>
  {finished?<div className={s.detectiveResult}><img src={mascotPose(6)} alt="" width="140" height="140"/><div><h3>Отличное путешествие!</h3><p>Верных ответов: {score} из {questions.length}. Спасибо за игру! Возвращайся к Писанию и открывай контекст.</p><button onClick={restart}>Играть ещё раз</button></div></div>:<>
   <div className={s.detectiveTop}><span>Задание {index+1} из {questions.length}</span><progress max={questions.length} value={index+Number(!!result)} aria-label="Прогресс игры"/></div>
   <div className={s.detectiveScene} key={index+"-"+(result?.correct??"guess")} data-result={!result?"guess":result.correct?"correct":"retry"}>
    <img src={mascotPose(!result?4:result.correct?6:3)} alt="" width="124" height="124" decoding="async" loading="lazy"/>
    <div><h3>{mode==="speaker"?"Кто произнёс эти слова?":"Из какой книги этот отрывок?"}</h3><blockquote>«{q.quote}»</blockquote></div>
   </div>
   <div className={s.options}>{q.choices.map(c=><button key={c} disabled={!!result} className={result?(c===q.answer?s.correct:c===choice?s.incorrect:""):""} onClick={()=>{const answer=answerScripture(q,c);if(!answer)return;setChoice(c);if(answer.correct)setScore(n=>n+1)}}>{c}</button>)}</div>
   {result&&<div className={s.feedback} role="status"><strong>{result.correct?"Точно! Отлично получилось.":"Не беда, правильный вариант — "+result.answer+"."}</strong><p>{result.reference} · прочитай стих в контексте.</p><div className={s.actions}><a href={result.href}>Открыть в Библии →</a><button onClick={()=>{if(index===questions.length-1){setFinished(true);done(mode)}else{setIndex(index+1);setChoice("")}}}>{index===questions.length-1?"Завершить игру":"Следующая загадка →"}</button></div></div>}
  </>}
  <small>Фрагменты: Русская открытая Библия (ROB), © 2020 Door43 World Missions Community, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. <a href="https://git.door43.org/ru_gl/ru_ROB_usfm_text/commit/3801005a24b2e3dda1a03a7bd242f5b10e5a55b0" target="_blank" rel="noreferrer">Источник</a>. Текст не изменён.</small>
 </div>
}
