"use client"
import {useState,useRef,useEffect} from "react"
import {usePathname} from "next/navigation"
import {expressionForMood,expressionForPose} from "./mascot-expressions.mjs"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {dialogueScene,dialogueChoose} from "./mascot-dialogue.mjs"
import {mascotPose} from "./mascot-journey.mjs"
import {companionMood,type Companion} from "./mascot-daily.mjs"
import s from "./DaniilGuide.module.css"

export default function DaniilDialogue({mood,onClose,onSuggestion,onNavigate}:{mood:Companion["mood"];onClose:()=>void;onSuggestion:()=>void;onNavigate:()=>void}){
 const [history,setHistory]=useState(["start"]),[speaking,setSpeaking]=useState(false)
 const [replay,setReplay]=useState(0),[canReplay,setCanReplay]=useState(false)
 useEffect(()=>{
  const media=window.matchMedia("(prefers-reduced-motion: no-preference)")
  const update=()=>setCanReplay(media.matches&&document.documentElement.dataset.motion==="on")
  const observer=new MutationObserver(update)
  observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]})
  media.addEventListener("change",update);update()
  return()=>{observer.disconnect();media.removeEventListener("change",update)}
 },[])
 const [reaction,setReaction]=useState<"think"|"encourage"|"read"|"discover"|"quiet"|"gratitude"|"question"|null>(null)
 const pathname=usePathname()
 const [tour,setTour]=useState(false),[tourStep,setTourStep]=useState(0)
 const stops=[{title:"Библия",text:"Начни с Писания: выбери книгу, прочитай главу и открой мастерскую исследования.",href:"/bible"},{title:"Библейские приключения",text:"Проверь, как ты понял повествование, и возвращайся к указанным отрывкам.",href:"/activities"},{title:"О служении",text:"Познакомься с историей и служением — это свидетельство, а не замена личному познанию Христа.",href:"/about"},{title:"Оформление",text:"В верхней части сайта можно настроить тему или включить тихий режим для чтения.",href:"/"},{title:"Молитва",text:"Остановись, прочитай Писание и обратись к Богу своими словами.",href:"/prayer"},{title:"Моё пространство",text:"Возвращайся к своим личным заметкам и избранному в удобном темпе.",href:"/account"}]
 const contextIndex=stops.findIndex(item=>item.href!=="/"&&pathname?.startsWith(item.href))
 const currentTour=stops[tourStep]
 const title=useRef<HTMLHeadingElement>(null)
 const id=history.at(-1)||"start",scene=dialogueScene(id),step=history.length-1
 const style=companionMood({mood}),portrait=step===0?style.previewImage:scene.image,text=step===0?style.greeting+" "+scene.text:scene.text
 const replies={gratitude:"Вспомни один дар Божий сегодня. Прочитай Колоссянам 3:15–17 и поблагодари Христа своими словами.",question:pathname?.startsWith("/bible")?"Сформулируй вопрос к отрывку: кто говорит, кому и почему? Затем проверь ближайший контекст.":"Можно начать с вопроса о Христе. Открой Библию и сравни ответ с контекстом Писания.",discover:pathname?.startsWith("/bible")?"Найди один стих, сравни его с ближайшим контекстом и запиши вопрос для дальнейшего исследования.":"Выбери одно направление: чтение, молитва или знакомство с жизнью служения.",quiet:"Можно остановиться. Открой Писание, прочитай небольшой отрывок и оставь себе время для молитвы.",think:"Давай без спешки. Выбери один вопрос, который сейчас важен, и открой подходящий раздел.",encourage:"Не нужно проходить всё сразу. Ты можешь сделать один маленький шаг и вернуться позже.",read:"Открой Писание и прочитай отрывок в контексте. Мультяшный помощник — только указатель."}
 const contextual=pathname?.startsWith("/activities")?{title:"Игровой мир",tip:"Выбери историю, найди ответ в Писании и не спеши переходить дальше.",href:"/activities#daniil-play",action:"К приключениям"}:pathname?.startsWith("/prayer")?{title:"Молитва",tip:"Можно начать с благодарности, а затем своими словами обратиться к Отцу.",href:"/bible?book=50&chapter=4&verse=6",action:"Прочитать Филиппийцам 4:6"}:pathname?.startsWith("/account")?{title:"Личное пространство",tip:"Возвращайся к прочитанному, не сравнивая свой темп с другими.",href:"/bible?book=43&chapter=15&verse=4",action:"Прочитать Иоанна 15:4"}:pathname?.startsWith("/bible")?{title:"Исследование Писания",tip:"Выбери контекст, затем проверь вывод по другим отрывкам.",href:"/bible?book=44&chapter=17&verse=11",action:"Прочитать Деяния 17:11"}:{title:"Первый шаг",tip:"Начни с небольшого отрывка Евангелия и одного вопроса к нему.",href:"/bible?book=43&chapter=1&verse=1",action:"Открыть Евангелие от Иоанна"};
 const reactionTitles={gratitude:"Благодарность",question:"Вопрос к Писанию",discover:"Исследуем вместе",quiet:"Время тишины",think:"Время размышления",encourage:"Слово поддержки",read:"К Слову Божьему"}
 const [practice,setPractice]=useState(false),[practiceStep,setPracticeStep]=useState(0)
 const practices=[{title:"Остановись",text:"Сделай паузу. Вспомни, что не нужно заслуживать Божью любовь своими достижениями."},{title:"Прочитай",text:"Открой Римлянам 8:31–39. Что Павел говорит о любви Божией во Христе?"},{title:"Ответь",text:"Подумай, как сегодня доверить Христу один конкретный страх. Можно завершить короткой молитвой."}]
 const currentPractice=practices[practiceStep]
 const activeTitle=practice?currentPractice.title:tour?currentTour.title:reaction?reactionTitles[reaction]:scene.title
 const activeText=practice?currentPractice.text:tour?currentTour.text:reaction?replies[reaction]:text
 useEffect(()=>{setReaction(null);setSpeaking(false);title.current?.focus({preventScroll:true})},[id])
 return <section className={s.dialogue} aria-labelledby="daniil-dialogue-title">
  <div className={s.dialogueToolbar}><button type="button" className={s.guideChip} onClick={onClose}>← Все подсказки</button><button type="button" className={s.guideChip} disabled={step===0&&!reaction&&!practice&&!tour} onClick={()=>{setHistory(["start"]);setReaction(null);setPractice(false);setTour(false);setReplay(n=>n+1)}}>Сначала ↻</button></div>
  <div className={s.dialogueScene} key={id} data-mood={portrait}>
   <LivingDaniil fallback={mascotPose(portrait)} waveOnView={false} speaking={speaking} gestureKey={replay} gesture={practice?"think":tour?"discover":(reaction==="gratitude"?"encourage":reaction==="question"?"think":reaction)??(step===0?expressionForMood(mood):expressionForPose(portrait))}/>
   <div><small>Даниил</small><h3 id="daniil-dialogue-title" ref={title} tabIndex={-1}>{activeTitle}</h3><p aria-live="polite">{activeText}</p></div>
  </div>
  <div className={s.dialogueToolbar}><button type="button" className={s.guideChip} aria-expanded={tour} onClick={()=>{setPractice(false);setTour(v=>!v);setTourStep(Math.max(0,contextIndex));setReplay(n=>n+1)}}>{tour?"Закрыть экскурсию":"Экскурсия по сайту"}</button></div>
 <div className={s.dialogueToolbar}><button type="button" className={s.guideChip} aria-expanded={practice} onClick={()=>{setTour(false);setPractice(v=>!v);setPracticeStep(0);setReplay(n=>n+1)}}>{practice?"Закрыть паузу":"Три шага с Писанием"}</button></div>
 {practice?<div className={s.dialogueOptions}><progress aria-label="Шаг личного размышления" value={practiceStep+1} max={practices.length}/><a className={s.inviteLink} href={practiceStep===2?"/prayer":"/bible"} onClick={onNavigate}>{practiceStep===2?"К молитве":"Открыть Библию"} →</a><div className={s.dialogueToolbar}><button type="button" className={s.guideChip} disabled={practiceStep===0} onClick={()=>{setPracticeStep(n=>n-1);setReplay(n=>n+1)}}>← Назад</button><button type="button" className={s.guideChip} onClick={()=>{if(practiceStep===practices.length-1)setPractice(false);else setPracticeStep(n=>n+1);setReplay(n=>n+1)}}>{practiceStep===practices.length-1?"Завершить":"Далее →"}</button></div></div>:tour?<div className={s.dialogueOptions}><progress aria-label="Прогресс экскурсии" value={tourStep+1} max={stops.length}/><p aria-live="polite">Остановка {tourStep+1} из {stops.length}</p><div className={s.dialogueToolbar} role="group" aria-label="Остановки экскурсии">{stops.map((stop,index)=><button type="button" className={s.guideChip} key={stop.title} aria-pressed={tourStep===index} onClick={()=>{setTourStep(index);setReplay(n=>n+1)}}>{stop.title}</button>)}</div><a className={s.inviteLink} href={currentTour.href} onClick={onNavigate}>Открыть: {currentTour.title} →</a><div className={s.dialogueToolbar}><button type="button" className={s.guideChip} disabled={tourStep===0} onClick={()=>{setTourStep(n=>n-1);setReplay(n=>n+1)}}>← Назад</button><button type="button" className={s.guideChip} onClick={()=>{if(tourStep===stops.length-1)setTour(false);else setTourStep(n=>n+1);setReplay(n=>n+1)}}>{tourStep===stops.length-1?"Завершить":"Далее →"}</button></div></div>:<>
 <div className={s.dialogueToolbar}><small aria-live="polite">Шаг {step+1}</small>{canReplay&&<button type="button" className={s.guideChip} disabled={speaking} onClick={()=>setReplay(n=>n+1)}>Повторить жест ↻</button>}</div>
  {step>0&&<details><summary style={{cursor:"pointer",padding:"8px 0"}}>Наш разговор</summary><ol style={{display:"grid",gap:8,paddingInlineStart:24,marginBlock:8}}>{history.slice(0,-1).map((sceneId,index)=>{const previous=dialogueScene(sceneId),choice=previous.choices?.find(c=>c.next===history[index+1]);return <li key={sceneId+":"+index}><div><small>{previous.title}</small><div>{choice?.label}</div><button type="button" className={s.guideChip} onClick={()=>setHistory(old=>old.slice(0,index+1))}>Вернуться к этому выбору</button></div></li>})}</ol></details>}
  {step>0&&<div className={s.dialogueChoiceBubble}>Ты: {dialogueScene(history[history.length-2]).choices?.find(c=>c.next===id)?.label}</div>}
  {scene.choices&&<div className={s.dialogueOptions}>{scene.choices.map(c=><button type="button" key={c.next} onClick={()=>setHistory(old=>dialogueChoose(old,c.next))}>{c.label}<span aria-hidden="true">→</span></button>)}</div>}
  {scene.link&&<div className={s.dialogueOptions}><a className={s.inviteLink} href={scene.link.href} onClick={onNavigate}>{scene.link.label} →</a>{scene.extra&&<a className={s.guideChip} href={scene.extra.href} onClick={onNavigate}>{scene.extra.label} →</a>}</div>}
  <div className={s.dialogueToolbar} aria-label="Реакции помощника">{([['think','Хочу подумать'],['encourage','Нужна поддержка'],['read','К Писанию'],['discover','Хочу исследовать'],['quiet','Нужна тишина'],['gratitude','Хочу поблагодарить'],['question','У меня вопрос']] as const).map(([key,label])=><button type="button" className={s.guideChip} key={key} aria-pressed={reaction===key} disabled={speaking} onClick={()=>{setReaction(old=>old===key?null:key);setReplay(n=>n+1)}}>{label}</button>)}</div>
  {reaction&&<div className={s.dialogueOptions}><div className={s.dialogueChoiceBubble}><strong>{contextual.title}</strong><p>{contextual.tip}</p><a className={s.guideChip} href={contextual.href} onClick={onNavigate}>{contextual.action} →</a></div><a className={s.inviteLink} href={reaction==="quiet"?"/bible":reaction==="discover"?"/bible":(reaction==="encourage"||reaction==="gratitude")?"/prayer":"/bible"} onClick={onNavigate}>{(reaction==="encourage"||reaction==="gratitude")?"Перейти к молитве":"Открыть Библию"} →</a>{reaction!=="read"&&<button type="button" onClick={()=>{setReaction("read");setReplay(n=>n+1)}}>Продолжить с Писанием</button>}{reaction!=="quiet"&&<button type="button" onClick={()=>{setReaction("quiet");setReplay(n=>n+1)}}>Перейти к тихому размышлению</button>}<button type="button" onClick={()=>{setReaction(null);setReplay(n=>n+1)}}>Вернуться к разговору</button></div>}
  </>}
  <GuideVoice text={activeTitle+" "+activeText} styleMood={mood} onSpeakingChange={setSpeaking}/>
  <div className={s.dialogueToolbar}>{step>0?<button type="button" className={s.guideChip} onClick={()=>setHistory(old=>old.slice(0,-1))}>← Назад к выбору</button>:<button type="button" className={s.guideChip} onClick={onSuggestion}>Предложи занятие сам ✧</button>}</div>
  <small>Это интерактивный сценарий навигации, не разговор с настоящим Даниилом или ИИ. Выборы не сохраняются и не отправляются на сервер.</small>
 </section>
}
