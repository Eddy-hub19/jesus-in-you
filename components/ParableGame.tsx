"use client"
import {useEffect,useState,useRef} from "react"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {mascotPose} from "./mascot-journey.mjs"
import {parables,parableAnswer} from "./play-world.mjs"
import {cleanJourneyPresets,upsertJourneyPreset,serializeSharedJourney,parseSharedJourney,JOURNEY_PRESETS_KEY,type JourneyPreset} from "./living-tools.mjs"
import s from "./ActivityHub.module.css"
import w from "./PlayWorld.module.css"
const parableIds=parables.map(p=>p.id)
const routes = [
 {id:"all",label:"Все притчи",ids:[] as string[]},
 {id:"mercy",label:"Милость и возвращение",ids:["sheep","father","samaritan","coin"]},
 {id:"kingdom",label:"Царство Божие",ids:["seed","treasure","mustard","pearl"]},
 {id:"action",label:"Вера и поступки",ids:["house","two-sons"]},
 {id:"mix",label:"Путешествие-сюрприз",ids:[]},
 {id:"references",label:"Библейский навигатор: найди место",ids:[]},
 {id:"study",label:"Путешествие с открытой Библией",ids:[]},
]
export default function ParableGame({done}:{done:(id:"parable")=>void}){
 const [index,setIndex]=useState(0),[answer,setAnswer]=useState(""),[score,setScore]=useState(0),[hint,setHint]=useState(false),[finished,setFinished]=useState(false),[speaking,setSpeaking]=useState(false)
 const [review,setReview]=useState<Record<string,string>>({})
 const [marked,setMarked]=useState<string[]>([])
 function toggleMarked(id:string){setMarked(prev=>prev.includes(id)?prev.filter(value=>value!==id):[...prev,id])}
 const [route,setRoute]=useState("all")
 const [customIds,setCustomIds]=useState<string[]>([])
 const [customStudy,setCustomStudy]=useState(false),[reviewStudy,setReviewStudy]=useState(false)
 const [presets,setPresets]=useState<JourneyPreset[]>([])
 const [presetName,setPresetName]=useState("")
 const [routeCode,setRouteCode]=useState("")
 const [codeStatus,setCodeStatus]=useState("")
 const [presetReady,setPresetReady]=useState(false),[presetStatus,setPresetStatus]=useState("")
 useEffect(()=>{try{setPresets(cleanJourneyPresets(localStorage.getItem(JOURNEY_PRESETS_KEY),parableIds));setPresetReady(true)}catch{setPresetStatus("Хранилище браузера недоступно.")}},[])
 function savePresets(next:JourneyPreset[]){
  try{localStorage.setItem(JOURNEY_PRESETS_KEY,JSON.stringify(next));setPresets(next);setPresetStatus("Маршруты сохранены на устройстве.")}
  catch{setPresetStatus("Не удалось сохранить маршруты.")}
 }
 function moveCustom(id:string,offset:number){setCustomIds(prev=>{const from=prev.indexOf(id),to=from+offset;if(from<0||to<0||to>=prev.length)return prev;const next=prev.slice();[next[from],next[to]]=[next[to],next[from]];return next})}
 function toggleCustom(id:string){setCustomIds(prev=>prev.includes(id)?prev.filter(value=>value!==id):[...prev,id])}
 const [recall,setRecall]=useState(false),[choicesVisible,setChoicesVisible]=useState(false)
 const [challengeIds,setChallengeIds]=useState<string[]>([]),[reviewRefs,setReviewRefs]=useState(false)
 const studyMode=route==="study"||route==="custom-study"||(route==="review"&&reviewStudy)
 const [journeyLength,setJourneyLength]=useState(4)
 const [ownAnswer,setOwnAnswer]=useState("")
 const [ownAnswers,setOwnAnswers]=useState<Record<string,string>>({})
 const flexibleRoute=route==="mix"||route==="references"||route==="study"
 const [readFirst,setReadFirst]=useState(false)
 const referenceMode=route==="references"||(route==="review"&&reviewRefs)
 const questions=route==="all"?parables:route==="mix"||route==="review"||route==="custom"||route==="references"||studyMode?challengeIds.flatMap(id=>parables.filter(item=>item.id===id)):parables.filter(item=>routes.find(r=>r.id===route)?.ids.includes(item.id))
 function newMix(length=journeyLength){const ids=parables.map(item=>item.id);for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}return ids.slice(0,Math.min(length,ids.length))}
 const heading=useRef<HTMLHeadingElement>(null)
 const q=questions[index]
 const correctFor=(item:typeof parables[number])=>referenceMode?item.ref:item.answer
 const promptFor=(item:typeof parables[number])=>referenceMode?"Где в Библии находится эта история? "+item.question:item.question
 const scoreFor=(item:typeof parables[number],value:string)=>!value?null:referenceMode?{correct:value===item.ref,answer:item.ref,detail:"Открой отрывок и прочитай притчу в контексте."}:parableAnswer(item.id,value)
 const refs=[...new Set(parables.map(item=>item.ref))].filter(ref=>ref!==q.ref)
 const options=referenceMode?[...refs.slice(index%Math.max(1,refs.length)).concat(refs).filter((ref,i,all)=>all.indexOf(ref)===i).slice(0,3),q.ref].sort((a,b)=>a.localeCompare(b,"ru")):q.choices
 const result=scoreFor(q,answer)
 const mistakes=questions.filter(item=>review[item.id]&&review[item.id]!==correctFor(item)).map(item=>item.id)
 const revisit=questions.filter(item=>mistakes.includes(item.id)||marked.includes(item.id)).map(item=>item.id)
 const text=finished?"Мы прошли выбранный маршрут! Спасибо за игру. Можно снова открыть их в Библии.":result?(result.correct?"Отлично! ":"Не страшно. Правильный ответ: "+result.answer+". ")+result.detail:promptFor(q)
 function next(){
  if(!result)return
  if(index===questions.length-1){setFinished(true);if(route==="all")done("parable")}
  else{setIndex(n=>n+1);setAnswer("");setHint(false);setChoicesVisible(false);setReadFirst(false);setOwnAnswer("")}
  requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}))
 }
 function restart(){setIndex(0);setAnswer("");setScore(0);setHint(false);setFinished(false);setReview({});setMarked([]);setChoicesVisible(false);setReadFirst(false);setOwnAnswer("");setOwnAnswers({});requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}))}
 return <div className={s.detective} data-no-sound>
  <label>Тематический маршрут
   <select value={route} onChange={e=>{const value=e.target.value;if(value==="mix"||value==="references"||value==="study")setChallengeIds(newMix());setRoute(value);restart()}} aria-describedby="parable-route-help">{routes.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}{route==="review"&&<option value="review">Повторение выбранных заданий</option>}{route==="custom"&&<option value="custom">Мой маршрут</option>}{route==="custom-study"&&<option value="custom-study">Мой маршрут · с Библией</option>}</select>
  </label>
  <small id="parable-route-help">Смена маршрута начинает новую игру. Для отметки общего прохождения выбери все притчи.</small>
  <div data-ci-journey-length="268"><label>Длина нового путешествия <select value={journeyLength} onChange={e=>setJourneyLength(Number(e.target.value))}>{[3,4,6,parables.length].filter((n,i,a)=>n<=parables.length&&a.indexOf(n)===i).map(n=><option key={n} value={n}>{n} притч</option>)}</select></label>{flexibleRoute&&<button type="button" onClick={()=>{setChallengeIds(newMix());restart()}}>Начать новый маршрут</button>}<small>Размер применяется к новому случайному маршруту, текущие ответы не меняются до запуска.</small></div>
  <details data-ci-custom-route="283"><summary>Создать своё путешествие</summary><p>Выбери притчи и их порядок. Новый маршрут начнётся только после нажатия кнопки.</p><div style={{display:"grid",gap:8,maxHeight:300,overflowY:"auto"}}>{parables.map(item=><label key={item.id} style={{display:"flex",alignItems:"baseline",gap:8}}><input type="checkbox" checked={customIds.includes(item.id)} onChange={()=>toggleCustom(item.id)}/><span>{customIds.includes(item.id)?customIds.indexOf(item.id)+1+". ":""}{item.question} · {item.ref}</span></label>)}</div><small role="status">Выбрано: {customIds.length} из {parables.length}</small><fieldset data-ci-route-presets="293" style={{display:"grid",gap:8,minWidth:0}}><legend>Моя коллекция маршрутов</legend><label>Название маршрута<input value={presetName} maxLength={32} placeholder="Например: Милость" onChange={e=>setPresetName(e.target.value)} style={{display:"block",width:"100%",boxSizing:"border-box",padding:8,borderRadius:8,border:"1px solid var(--line)",background:"var(--card)",color:"var(--ink)",font:"inherit"}}/></label><button type="button" disabled={!presetReady||!presetName.trim()||!customIds.length||(presets.length>=5&&!presets.some(p=>p.name.toLocaleLowerCase("ru")===presetName.trim().toLocaleLowerCase("ru")))} onClick={()=>savePresets(upsertJourneyPreset(presets,presetName,customIds,parableIds,customStudy))}>Сохранить маршрут</button>{presets.map(p=><div key={p.name} style={{display:"flex",flexWrap:"wrap",gap:6,alignItems:"center"}}><button type="button" onClick={()=>{setCustomIds(p.ids.slice());setCustomStudy(p.study===true);setPresetName(p.name);setPresetStatus("Маршрут загружен для редактирования; текущая игра не изменена.")}}>{p.name} · {p.ids.length}{p.study?" · с Библией":""}</button><button type="button" aria-label={"Удалить маршрут "+p.name} onClick={()=>savePresets(presets.filter(x=>x.name!==p.name))}>Убрать</button></div>)}<small>До пяти маршрутов в этом браузере; сохраняются порядок и режим изучения. Одинаковое название обновляет маршрут. Загрузка не прерывает игру.</small><small role="status">{presetStatus}</small></fieldset><details data-ci-route-exchange="298"><summary>Поделиться маршрутом</summary><div style={{display:"grid",gap:8,marginTop:8}}><label>Код выбранного маршрута<input readOnly value={serializeSharedJourney(customIds,parableIds,customStudy)} style={{display:"block",width:"100%",boxSizing:"border-box",color:"var(--ink)",background:"var(--card)"}}/></label><button type="button" disabled={!customIds.length} onClick={async()=>{try{await navigator.clipboard.writeText(serializeSharedJourney(customIds,parableIds,customStudy));setCodeStatus("Код маршрута скопирован.")}catch{setCodeStatus("Выдели код вручную.")}}}>Копировать код маршрута</button><label>Полученный код<textarea value={routeCode} maxLength={512} rows={2} onChange={e=>{setRouteCode(e.target.value);setCodeStatus("")}} style={{display:"block",width:"100%",boxSizing:"border-box",color:"var(--ink)",background:"var(--card)"}}/></label><button type="button" disabled={!routeCode.trim()} onClick={()=>{const shared=parseSharedJourney(routeCode,parableIds);if(!shared){setCodeStatus("Неверный код маршрута.");return}setCustomIds(shared.ids);setCustomStudy(shared.study);setCodeStatus("Маршрут загружен для редактирования. Игра не изменена.")}}>Загрузить код маршрута</button><small>Код содержит порядок притч и режим изучения, без ответов и результатов. Старые коды по-прежнему работают.</small><small role="status">{codeStatus}</small></div></details>{customIds.length>0&&<div data-ci-route-order="288"><strong>Порядок путешествия</strong><ol style={{display:"grid",gap:8,paddingInlineStart:24}}>{customIds.map((id,i)=>{const item=parables.find(p=>p.id===id);return <li key={id}><span>{item?.ref}</span><div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:4}}><button type="button" disabled={i===0} aria-label={"Переместить выше: "+item?.ref} onClick={()=>moveCustom(id,-1)}>↑ Выше</button><button type="button" disabled={i===customIds.length-1} aria-label={"Переместить ниже: "+item?.ref} onClick={()=>moveCustom(id,1)}>↓ Ниже</button></div></li>})}</ol><small>Порядок сохраняется для нового маршрута. Текущая игра не меняется.</small></div>}<div style={{display:"flex",flexWrap:"wrap",gap:8}}><label data-ci-custom-study="303" style={{display:"flex",alignItems:"center",gap:8}}><input type="checkbox" checked={customStudy} onChange={e=>setCustomStudy(e.target.checked)}/> Сначала читать каждую притчу в Библии</label><button type="button" disabled={!customIds.length} onClick={()=>{setChallengeIds(customIds.slice());setRoute(customStudy?"custom-study":"custom");restart()}}>Начать мой маршрут</button><button type="button" onClick={()=>setCustomIds([])}>Очистить выбор</button></div></details>
  <label><input type="checkbox" checked={recall} onChange={e=>{setRecall(e.target.checked);setChoicesVisible(false)}}/> Сначала вспомнить ответ самостоятельно</label>
  <div className={s.detectiveTop}><span>{finished?"Все задания пройдены":("Притча "+(index+1)+" из "+questions.length)}</span><progress max={questions.length} value={finished?questions.length:index+Number(!!result)} aria-label="Прогресс игры"/></div>
  <details data-ci-journey-map="273"><summary>Карта путешествия · {Object.keys(review).length} из {questions.length}</summary><ol style={{display:"grid",gap:8,paddingInlineStart:24,marginBlock:10}}>{questions.map((item,i)=>{const visited=Boolean(review[item.id]);const current=!finished&&i===index;return <li key={item.id} aria-current={current?"step":undefined} data-current={current} data-visited={visited} style={{padding:8,borderRadius:10,border:"1px solid var(--line)",minWidth:0}}><strong>Станция {i+1}</strong> · {current?"Сейчас здесь":visited?"Пройдена":"Впереди"}{visited&&<><p style={{marginBlock:6}}>{item.question}</p><a className={w.link} href={item.href} target="_blank" rel="noopener noreferrer">Вернуться к {item.ref} ↗</a></>}{!visited&&current&&<p style={{marginBlock:6}}>Ответь на текущий вопрос, чтобы открыть станцию.</p>}</li>})}</ol><small>Карта показывает путь; результаты открываются после ответа. Она не позволяет пропускать задания.</small></details>
  <div className={w.scene}><LivingDaniil fallback={mascotPose(finished||result?.correct?6:result?3:4)} waveOnView={false} gesture={finished||result?.correct?"celebrate":result?"encourage":"think"} gestureKey={index+"-"+(finished?"finish":answer)} speaking={speaking}/><div><h3 ref={heading} tabIndex={-1}>{finished?"Мы справились!":promptFor(q)}</h3><p>{finished?text:result?text:studyMode?"Сначала прочитай притчу в Библии, затем ответь своими словами.":referenceMode?"Выбери ссылку на отрывок. После ответа откроется сам текст.":"Попробуй вспомнить историю. Можно открыть подсказку."}</p></div></div>
  {finished?<><p>Верных ответов: {score} из {questions.length}. Это результат игры, не оценка веры.</p><details><summary>Разобрать ответы вместе с Даниилом</summary><ol>{questions.map(item=>{const chosen=review[item.id];const r=chosen?scoreFor(item,chosen):null;return <li key={item.id}><p><strong>{promptFor(item)}</strong></p><p>{r?.correct?"Верно":"Стоит повторить"} · Твой ответ: {chosen||"—"}</p>{ownAnswers[item.id]&&<p>До выбора вариантов: {ownAnswers[item.id]}</p>}{!r?.correct&&<p>Правильный ответ: {correctFor(item)}</p>}{r&&<p>{r.detail}</p>}<label><input type="checkbox" checked={marked.includes(item.id)} onChange={()=>toggleMarked(item.id)}/> Вернуться к этой притче</label><a className={w.link} href={item.href} target="_blank" rel="noopener noreferrer">Читать {item.ref} ↗</a></li>})}</ol></details>{revisit.length>0&&<button type="button" onClick={()=>{setChallengeIds(revisit);setReviewRefs(referenceMode);setReviewStudy(studyMode);setRoute("review");restart()}}>Повторить ошибки и отмеченные притчи ({revisit.length})</button>}<button type="button" onClick={()=>{if(flexibleRoute)setChallengeIds(newMix());restart()}}>{flexibleRoute?"Новое путешествие":"Играть ещё раз"}</button></>:<>
    {studyMode&&!readFirst&&!result?<div data-ci-study-trail="263" className={s.feedback}><a className={w.link} href={q.href} target="_blank" rel="noopener noreferrer">Прочитать {q.ref} ↗</a><p>Обрати внимание на персонажей и главную мысль притчи.</p><button type="button" onClick={()=>setReadFirst(true)}>Я прочитал, перейти к вопросу</button></div>:recall&&!choicesVisible&&!result?<div data-ci-recall="258" className={s.feedback}><p>Попробуй ответить своими словами. Когда будешь готов, открой варианты и сравни их со своим ответом.</p><label>Мой ответ (необязательно)<textarea rows={2} maxLength={400} value={ownAnswer} onChange={e=>setOwnAnswer(e.target.value)} style={{display:"block",width:"100%",boxSizing:"border-box",font:"inherit",background:"var(--card)",color:"var(--ink)",border:"1px solid var(--line)",borderRadius:8,padding:8}}/></label><button type="button" onClick={()=>setChoicesVisible(true)}>Показать варианты ответа</button></div>:<div className={s.options}>{options.map(c=><button key={c} disabled={!!result} className={result?(c===correctFor(q)?s.correct:c===answer?s.incorrect:""):""} onClick={()=>{if(result)return;const r=scoreFor(q,c);if(!r)return;setAnswer(c);setReview(prev=>({...prev,[q.id]:c}));if(ownAnswer.trim())setOwnAnswers(prev=>({...prev,[q.id]:ownAnswer.trim()}));if(r.correct)setScore(n=>n+1)}}>{c}</button>)}</div>}
    {!result&&(!studyMode||readFirst)&&<button type="button" aria-expanded={hint} onClick={()=>setHint(x=>!x)}>{hint?"Скрыть подсказку":"Подсказка Даниила"}</button>}
    {hint&&!result&&(!studyMode||readFirst)&&<p role="status">{referenceMode?"Вспомни, в каком Евангелии описан этот эпизод. "+q.hint:q.hint}</p>}
    {(!referenceMode||result)&&(!recall||choicesVisible||result)&&<a className={w.link} href={q.href} target="_blank" rel="noopener noreferrer">Открыть {q.ref} ↗ (новая вкладка)</a>}
    {result&&<div className={s.feedback} role="status"><strong>{result.correct?"Верный ответ!":"Ответ: "+result.answer}</strong><p>{result.detail}</p>{ownAnswers[q.id]&&<p>Твой первоначальный ответ: {ownAnswers[q.id]}. Сравни его с объяснением.</p>}<label><input type="checkbox" checked={marked.includes(q.id)} onChange={()=>toggleMarked(q.id)}/> Хочу вернуться к этой притче</label>{studyMode&&<p>Для размышления: как главная мысль притчи связана с твоей повседневной жизнью?</p>}<button type="button" onClick={next}>{index===questions.length-1?"Завершить игру":"Следующая притча →"}</button></div>}
  </>}
  <GuideVoice text={text} onSpeakingChange={setSpeaking} showSettings={false} playLabel="▶ Послушать Даниила"/>
  <small>Вопросы и объяснения — краткий пересказ указанных отрывков Писания. Открой сам текст, чтобы прочитать в контексте.</small>
 </div>
}
