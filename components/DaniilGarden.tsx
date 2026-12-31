"use client"
import {useEffect,useRef,useState} from "react"
import {cleanProgress,PROGRESS_KEY,type Progress} from "./activity-tools.mjs"
import {cleanQuests,QUEST_KEY,type QuestState} from "./mascot-quests.mjs"
import {GARDEN_KEY,plants,availablePlants,cleanGarden,gardenAction,gardenCounts,type GardenState} from "./play-world.mjs"
import {mascotPose} from "./mascot-journey.mjs"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {type ExpressionId} from "./mascot-expressions.mjs"
import s from "./PlayWorld.module.css"

const stages=["Посажено","Росток","Расцвело"]
export default function DaniilGarden(){
 const [garden,setGarden]=useState<GardenState>(()=>cleanGarden(null)),latest=useRef(garden)
 const [progress,setProgress]=useState<Progress>(()=>cleanProgress(null)),[quests,setQuests]=useState<QuestState>(()=>cleanQuests(null))
 const [ready,setReady]=useState(false),[selected,setSelected]=useState(0),[seed,setSeed]=useState(plants[0].id),[replace,setReplace]=useState(false)
 const [message,setMessage]=useState("Выбери растение и свободную грядку. Посадим его вместе!"),[gesture,setGesture]=useState<ExpressionId>("hello"),[revision,setRevision]=useState(0),[speaking,setSpeaking]=useState(false),[problem,setProblem]=useState(false)
 useEffect(()=>{
  function read(){
   try{
    const next=cleanGarden(JSON.parse(localStorage.getItem(GARDEN_KEY)||"null"));latest.current=next;setGarden(next);setReplace(false)
    setProgress(cleanProgress(JSON.parse(localStorage.getItem(PROGRESS_KEY)||"null")));setQuests(cleanQuests(JSON.parse(localStorage.getItem(QUEST_KEY)||"null")));setProblem(false)
   }catch{setProblem(true)}
  }
  read();setReady(true)
  function sync(e:StorageEvent){if(e.key===null||[GARDEN_KEY,PROGRESS_KEY,QUEST_KEY].includes(e.key))read()}
  addEventListener("storage",sync);return()=>removeEventListener("storage",sync)
 },[])
 const available=availablePlants(progress,quests),plant=available.find(p=>p.id===seed)||available[0]
 const plot=garden.plots[selected],current=plants.find(p=>p.id===plot?.id),counts=gardenCounts(garden)
 function speak(text:string,expression:ExpressionId){setMessage(text);setGesture(expression);setRevision(n=>n+1)}
 function save(next:GardenState){latest.current=next;setGarden(next);try{localStorage.setItem(GARDEN_KEY,JSON.stringify(next));setProblem(false)}catch{setProblem(true)}}
 function chooseSeed(id:string){
  const next=available.find(p=>p.id===id);if(!next)return
  setSeed(id);setReplace(false);speak("Хороший выбор: "+next.label+". "+next.idea+".", "think")
 }
 function choosePlot(index:number){
  setSelected(index);setReplace(false)
  const p=latest.current.plots[index],plant=plants.find(s=>s.id===p?.id)
  speak(p?plant?.label+". "+(p.stage===2?"Уже расцвело!":"Можно полить."):"Свободная грядка. Выбери растение и посади его.",p?.stage===2?"celebrate":"hello")
 }
 function act(action:"water"|"plant"){
  const result=gardenAction(latest.current,selected,action,plant.id,available.map(p=>p.id))
  if(result.kind==="invalid")return
  save(result.state);setReplace(false)
  if(result.kind==="planted")speak("Посажено! Полей растение, чтобы появился росток.","encourage")
  if(result.kind==="sprout")speak("Смотри, появился росток! Ещё один полив — и растение расцветёт.","encourage")
  if(result.kind==="bloom")speak("Как красиво! Растение расцвело. Спасибо, что позаботился о саде.","celebrate")
 }
 return <section className={s.card} data-no-sound data-play-focused aria-labelledby="garden-title">
  <h2 id="garden-title">Мой сад добра</h2>
  <p>Устрой маленький сад вместе с Даниилом: выбирай растения, сажай, поливай и любуйся. Растения не вянут, даже если ты надолго уйдёшь.</p>
  {!ready?<p>Открываем сад…</p>:<>
   <div className={s.garden}>
    <div className={s.gardenTop}><span>🌱 Посажено {counts.planted}/6</span><span>🌸 Расцвело {counts.blooming}/6</span></div>
    <div className={s.plots} role="group" aria-label="Грядки сада">{garden.plots.map((p,i)=>{
      const type=plants.find(seed=>seed.id===p?.id),icon=!p?"＋":p.stage===0?"🫘":p.stage===1?"🌱":type?.icon
      return <button type="button" key={i} className={s.plot} aria-pressed={selected===i} onClick={()=>choosePlot(i)} aria-label={"Грядка "+(i+1)+": "+(p?type?.label+", "+stages[p.stage]:"свободна")}><span className={s.plantVisual} data-bloom={p?.stage===2} aria-hidden="true">{icon}</span><strong>{type?.label||"Свободная грядка"}</strong><small>{p?stages[p.stage]:"Выбрать"}</small></button>
    })}</div>
   </div>
   <div className={s.gardenEditor}>
    <div><h3>Коллекция растений</h3><p>Выбирай любой доступный вид. Дополнительные растения открываются за практику.</p><div className={s.seeds} role="group" aria-label="Выбрать растение">{plants.map(p=>{const enabled=available.some(a=>a.id===p.id);return <button key={p.id} type="button" disabled={!enabled} aria-pressed={plant.id===p.id} onClick={()=>chooseSeed(p.id)}><span aria-hidden="true">{p.icon}</span><strong>{p.label}</strong><small>{enabled?p.idea:p.unlock==="game"?"Откроется после первого игрового значка":"Откроется после завершения мини-квеста"}</small></button>})}</div><div className={s.seedPreview} style={{marginTop:12}} aria-live="polite"><span aria-hidden="true">{plant.icon}</span><div><strong>Предпросмотр: {plant.label}</strong><small>{plant.idea}</small></div></div></div>
    <div className={s.plotEditor}>
      <h3>Грядка {selected+1}</h3>
      <p>{plot?(current?.label+" · "+stages[plot.stage]):"Свободная грядка"}</p>
      <div className={s.seedPreview}><span aria-hidden="true">{plot?plot.stage===0?"🫘":plot.stage===1?"🌱":current?.icon:plant.icon}</span><div><strong>{plot?current?.label:plant.label}</strong><small>{plot?stages[plot.stage]:"Предпросмотр выбранного растения"}</small></div></div>
      {!plot?<button type="button" className={s.primary} onClick={()=>act("plant")}>Посадить: {plant.label}</button>:plot.stage<2?<button type="button" className={s.primary} onClick={()=>act("water")}>💧 Полить растение</button>:<>
       <p>Растение расцвело! Можно оставить его или посадить другое.</p>
       {replace?<><p>Новое растение заменит цветок на этой грядке.</p><button type="button" className={s.primary} onClick={()=>act("plant")}>Посадить вместо: {plant.label}</button><button type="button" onClick={()=>setReplace(false)}>Отмена</button></>:<button type="button" onClick={()=>setReplace(true)}>Выбрать замену</button>}
      </>}
    </div>
   </div>
   <div className={s.scene}><LivingDaniil fallback={mascotPose(gesture==="celebrate"?6:gesture==="think"?4:gesture==="encourage"?3:0)} gesture={gesture} gestureKey={revision} speaking={speaking} waveOnView={false}/><div aria-live="polite"><h3>Даниил в саду</h3><p>{message}</p></div></div>
   {counts.blooming===6&&<p role="status" className={s.milestone}>🌼 Весь сад расцвёл! Теперь можно создавать новые сочетания.</p>}
   <GuideVoice text={message} onSpeakingChange={setSpeaking} showSettings={false} playLabel="▶ Послушать Даниила"/>
   <div className={s.links}><a href="/activities">Вернуться к играм →</a><a href="/activities#daniil-play">Мини-квесты →</a></div>
   <small>{problem?"Сохранение на устройстве недоступно; изменения могут исчезнуть после обновления.":"Сад и игровой прогресс сохраняются в этом браузере. Это творческая игра, не показатель духовной жизни."}</small>
  </>}
 </section>
}
