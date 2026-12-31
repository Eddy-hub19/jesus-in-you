"use client"




import {useCallback,useEffect,useRef,useState} from "react"
import {usePathname} from "next/navigation"
import {canAnimateMascot} from "./mascot-journey.mjs"
import {expressionFor,shouldPlayExpression,type ExpressionId} from "./mascot-expressions.mjs"
import {referenceDestination} from "./bible-navigation.mjs"
import {DANIIL_PREFS_KEY,parseDaniilPrefs,DANIIL_FAVORITE_MOMENT_KEY,DANIIL_FAVORITE_EVENT,validFavoriteMoment} from "./living-tools.mjs"
import s from "./DaniilGuide.module.css"




const roleGestures={teacher:"read",prayer:"quiet",artist:"discover",garden:"hello"} as const
export type DaniilRole=keyof typeof roleGestures
const greetings: {id:ExpressionId;label:string;feedback:string}[]=[
 {id:"hello",label:"Помахать",feedback:"Привет!"},
 {id:"encourage",label:"Ободри меня",feedback:"Ты не один!"},
 {id:"think",label:"Поразмышлять",feedback:"Думаю…"},
 {id:"celebrate",label:"Порадоваться",feedback:"Ура!"},
 {id:"read",label:"Почитать вместе",feedback:"Откроем Писание вместе!"},
 {id:"quiet",label:"Побыть в тишине",feedback:"Можно побыть в тишине."},
 {id:"discover",label:"Исследовать",feedback:"Давай откроем что-то новое!"},
]
const guidedMoments: {key:string;id:ExpressionId;label:string;feedback:string;next:string;reflection?:string;reference:string}[]=[
 {key:"welcome",id:"hello",label:"Я здесь впервые",feedback:"Начни с того, что тебе сейчас ближе: чтение Библии, знакомство со служением или тихое размышление.",next:"Выбери один раздел, не обязательно знакомиться со всем сайтом сразу.",reflection:"Возвращайся к Писанию в своём темпе. Здесь нет обязательных заданий.",reference:"Мф. 11:28–30"},
 {key:"focus",id:"read",label:"Хочу сосредоточиться на Слове",feedback:"Начни с небольшого отрывка. Прочитай его дважды и отметь главную мысль.",next:"Сформулируй главную мысль своими словами и проверь её в контексте главы.",reflection:"Если остался вопрос, запиши его и вернись к нему при следующем чтении.",reference:"Деян. 17:11"},
 {key:"pause",id:"quiet",label:"Мне нужна пауза",feedback:"Не спеши. Сделай паузу и обратись ко Христу в простой молитве.",next:"Поблагодари Бога за Его милость. Пусть пауза останется добровольной и без спешки.",reference:"Флп. 4:6–7"},
 {key:"group",id:"read",label:"Готовлю встречу или домашнюю группу",feedback:"Выбери один отрывок и прочитай его вместе с контекстом главы.",next:"Подготовь открытый вопрос о том, что текст говорит о Боге. Дай участникам время подумать.",reflection:"В конце предложи простой шаг применения и добровольную молитву. Не оценивай веру участников по их ответам.",reference:"2 Тим. 3:16–17"},
 {key:"friend",id:"encourage",label:"Хочу поддержать друга",feedback:"Сначала выслушай человека и спроси, чем можешь быть полезен.",next:"Предложи конкретную посильную помощь, уважая его выбор.",reflection:"Если человек согласен, помолись вместе с ним. Не обещай решить всё за него.",reference:"Гал. 6:2"},
 {key:"gratitude-daily",id:"quiet",label:"Хочу завершить день с благодарностью",feedback:"Вспомни одно событие дня, за которое можешь поблагодарить Бога.",next:"Прочитай отрывок и назови одну конкретную причину для благодарности.",reflection:"Не оценивай себя по количеству добрых дел. Заверши день свободной молитвой.",reference:"1 Фес. 5:16–18"},
 {key:"reconcile",id:"encourage",label:"Хочу сделать шаг к примирению",feedback:"Остановись и подумай, какую часть конфликта ты можешь исправить сам.",next:"Если это безопасно и уместно, предложи спокойный разговор без обвинений.",reflection:"Примирение нельзя принудить. Уважай границы другого человека и обращайся за поддержкой, если нужно.",reference:"Рим. 12:17–18"},
 {key:"listen",id:"quiet",label:"Хочу научиться слушать ближнего",feedback:"Дай человеку закончить мысль, не торопясь с ответом.",next:"Спроси, правильно ли ты понял его слова, и оставь место для уточнения.",reflection:"Прочитай стих и подумай, как проявить терпение в следующем разговоре.",reference:"Иак. 1:19–20"},
 {key:"next",id:"discover",label:"Хочу сделать шаг",feedback:"Выбери одно небольшое доброе дело, которое можешь сделать сегодня.",next:"Выбери конкретного человека, которому можешь помочь, и помолись о нём.",reflection:"В конце дня вспомни этот шаг без оценки себя и поблагодари Бога за возможность послужить.",reference:"Гал. 6:10"},
]
const contextualMoments: (typeof guidedMoments[number]&{section:string})[]=[
 {section:"bible",key:"question",id:"think",label:"У меня вопрос к тексту",feedback:"Запиши, что именно непонятно в тексте. Попробуй прочитать весь абзац.",next:"Сравни доступные переводы и проверь, что меняется, а что остаётся общим.",reflection:"Оставь вопрос открытым, если пока не нашёл ответа. Можно обсудить его с наставником.",reference:"Деян. 17:11"},
 {section:"bible",key:"context",id:"read",label:"Разобраться в контексте",feedback:"Прочитай стих вместе с тем, что написано до и после него. Кто говорит и к кому?",next:"Отметь, что говорит сам текст, и отдели это от собственных предположений.",reference:"Деян. 17:11"},
 {section:"play",key:"practice",id:"think",label:"Понять ответ в игре",feedback:"Не спеши выбирать вариант. Попробуй вспомнить библейскую историю.",next:"После ответа открой указанный отрывок и проверь, что ты понял.",reference:"Иак. 1:22"},
 {section:"prayer",key:"gratitude",id:"quiet",label:"Минута благодарности",feedback:"Вспомни одно доброе обстоятельство сегодняшнего дня и поблагодари Бога.",next:"Если хочешь, помолись о человеке, которому сегодня нужна поддержка.",reference:"1 Фес. 5:18"},
 {section:"studio",key:"design",id:"discover",label:"Создать спокойное оформление",feedback:"Выбери один цвет и сравни его с исходной темой.",next:"Проверь, легко ли читать текст. Оставь эффект только если он помогает.",reference:"1 Кор. 14:40"},
]
function momentsFor(path:string,role?:DaniilRole){
 const section=role==="artist"?"studio":role==="teacher"?"bible":role==="prayer"?"prayer":/^\/(bible(?:[-/]|$)|audio-bible|reading-plans|verse-memory)/.test(path)?"bible":/^\/(activities|play)(?:[/-]|$)/.test(path)?"play":/^\/(journal|faith|community|questions)(?:[/-]|$)/.test(path)?"prayer":""
 return [...contextualMoments.filter(item=>item.section===section),...guidedMoments]
}
// The first manual reaction is relevant to the current section; home keeps its familiar greeting.
function contextualGreetings(path:string,role?:DaniilRole){
 const first:ExpressionId=role?roleGestures[role]:/^\/(bible(?:[-/]|$)|audio-bible|reading-plans|verse-memory)/.test(path)?"read":/^\/(activities|play)(?:[/-]|$)/.test(path)?"discover":/^\/(journal|faith|community|questions)(?:[/-]|$)/.test(path)?"quiet":"hello"
 const preferred=greetings.find(g=>g.id===first)!
 const hint=role==="teacher"?"Прочитай отрывок целиком, затем обрати внимание на его контекст.":role==="prayer"?"Можно остановиться и помолиться своими словами.":role==="artist"?"Попробуй один эффект и сравни его с исходным видом.":role==="garden"?"Выбери растение и ухаживай за ним в своём темпе.":/^\/(bible(?:[-/]|$)|audio-bible|reading-plans|verse-memory)/.test(path)?"Выбери главу и прочитай её в контексте.":/^\/(activities|play)(?:[/-]|$)/.test(path)?"Выбери игру; после ответа открой место Писания.":/^\/(journal|faith|community|questions)(?:[/-]|$)/.test(path)?"Не спеши. Можно записать мысль или побыть в молитве.":/^\/(media|gallery|worship|sermons)(?:[/-]|$)/.test(path)?"Выбери материал, который хочешь посмотреть или послушать.":/^\/(books|blog|topics|church-history)(?:[/-]|$)/.test(path)?"Выбери тему и открывай материалы в своём темпе.":null
 return [hint?{...preferred,feedback:hint}:preferred,...greetings.filter(g=>g.id!==first)]
}
const MOTION_QUERY="(prefers-reduced-motion: no-preference)"
type MotionSubscriber=(enabled:boolean,pageVisible:boolean)=>void
const motionSubscribers=new Set<MotionSubscriber>()
const portraitSubscribers=new Map<Element,(visible:boolean)=>void>()
let motionMedia:MediaQueryList|null=null
let stopMotionWatch:(()=>void)|null=null
let portraitObserver:IntersectionObserver|null=null
function subscribeMotion(callback:MotionSubscriber){
 motionSubscribers.add(callback)
 const media=motionMedia??(motionMedia=typeof window.matchMedia==="function"?window.matchMedia(MOTION_QUERY):null)
 // Respect browser Data Saver where the Network Information API is supported.
 const connection=(navigator as Navigator & {connection?:EventTarget & {saveData?:boolean}}).connection
 const allowed=()=>!!media?.matches&&typeof MutationObserver!=="undefined"&&document.documentElement.dataset.motion==="on"&&!connection?.saveData
 const update=()=>{const enabled=allowed(),visible=!document.hidden;motionSubscribers.forEach(fn=>fn(enabled,visible))}
 if(!stopMotionWatch){
  const observer=typeof MutationObserver!=="undefined"?new MutationObserver(update):null
  observer?.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]})
  const modernMedia=typeof media?.addEventListener==="function"&&typeof media?.removeEventListener==="function"
  if(modernMedia)media?.addEventListener("change",update);else media?.addListener?.(update)
  document.addEventListener("visibilitychange",update);connection?.addEventListener?.("change",update)
  stopMotionWatch=()=>{observer?.disconnect();if(modernMedia)media?.removeEventListener("change",update);else media?.removeListener?.(update);document.removeEventListener("visibilitychange",update);connection?.removeEventListener?.("change",update);stopMotionWatch=null;motionMedia=null}
 }
 callback(allowed(),!document.hidden)
 return ()=>{motionSubscribers.delete(callback);if(!motionSubscribers.size)stopMotionWatch?.()}
}
function subscribePortrait(element:Element,callback:(visible:boolean)=>void){
 if(typeof IntersectionObserver==="undefined"){callback(false);return ()=>{}}
 if(!portraitObserver)portraitObserver=new IntersectionObserver(entries=>{for(const entry of entries)portraitSubscribers.get(entry.target)?.(entry.isIntersecting&&entry.intersectionRatio>=.3)},{threshold:[0,.3]})
 portraitSubscribers.set(element,callback);portraitObserver.observe(element)
 return ()=>{portraitSubscribers.delete(element);portraitObserver?.unobserve(element);if(!portraitSubscribers.size){portraitObserver?.disconnect();portraitObserver=null}}
}
// GIF assets are requested only after the portrait is visible and motion is allowed.
// Every gesture is finite; text and the selected original pose also work without motion.
export default function LivingDaniil({fallback,interactive=false,speaking=false,waveOnView=true,className="",gesture,gestureKey=0,journeyPortrait=false,supportPortrait=false,rolePortrait}:{fallback:string;interactive?:boolean;speaking?:boolean;waveOnView?:boolean;className?:string;gesture?:ExpressionId;gestureKey?:number|string;journeyPortrait?:boolean;supportPortrait?:boolean;rolePortrait?:DaniilRole}){
 const pathname=usePathname()||"/"
 const orderedGreetings=contextualGreetings(pathname,rolePortrait)
 const element=useRef<HTMLDivElement>(null)
 const [enabled,setEnabled]=useState(false),[visible,setVisible]=useState(false),[pageVisible,setPageVisible]=useState(false)
 const [motion,setMotion]=useState<{id:ExpressionId;sequence:number}|null>(null),[loaded,setLoaded]=useState(false)
 const [greetingIndex,setGreetingIndex]=useState(0)
 const [quickMode,setQuickMode]=useState<"context"|ExpressionId>("context")
 const [autoGreeting,setAutoGreeting]=useState(true)
 const [preferencesOpen,setPreferencesOpen]=useState(false)
 const [prefsReady,setPrefsReady]=useState(!interactive),[prefsSaved,setPrefsSaved]=useState(false),[prefsStatus,setPrefsStatus]=useState("")
 useEffect(()=>{
  if(!interactive)return
  try{const saved=parseDaniilPrefs(localStorage.getItem(DANIIL_PREFS_KEY),greetings.map(g=>g.id));if(saved){setQuickMode(saved.quickMode as "context"|ExpressionId);setAutoGreeting(saved.autoGreeting);setPrefsSaved(true)}}catch{setPrefsStatus("Хранилище браузера недоступно.")}
  setPrefsReady(true)
 },[interactive])
 function savePreferences(){
  try{localStorage.setItem(DANIIL_PREFS_KEY,JSON.stringify({quickMode,autoGreeting}));setPrefsSaved(true);setPrefsStatus("Настройки сохранены в этом браузере.")}catch{setPrefsStatus("Не удалось сохранить настройки.")}
 }
 function clearPreferences(){
  try{localStorage.removeItem(DANIIL_PREFS_KEY);setPrefsSaved(false);setQuickMode("context");setAutoGreeting(true);setGreetingIndex(0);setPrefsStatus("Сохранённые настройки удалены.")}catch{setPrefsStatus("Не удалось удалить настройки.")}
 }
 const greeting=quickMode==="context"?(orderedGreetings[greetingIndex]||orderedGreetings[0]):(orderedGreetings.find(g=>g.id===quickMode)||orderedGreetings[0])
 const [chosen,setChosen]=useState<ExpressionId|null>(null)
 const [manualOpen,setManualOpen]=useState(false),[momentKey,setMomentKey]=useState(""),[momentStep,setMomentStep]=useState(0)
 const availableMoments=momentsFor(pathname,rolePortrait)
 const moment=availableMoments.find(g=>g.key===momentKey)
 const [favoriteKey,setFavoriteKey]=useState(""),[favoriteStatus,setFavoriteStatus]=useState("")
 const favorite=availableMoments.find(g=>g.key===favoriteKey)
 useEffect(()=>{
  if(!interactive)return
  const refresh=()=>{try{setFavoriteKey(validFavoriteMoment(localStorage.getItem(DANIIL_FAVORITE_MOMENT_KEY),[...guidedMoments,...contextualMoments].map(g=>g.key)))}catch{setFavoriteStatus("Хранилище недоступно.")}}
  const sync=(e:StorageEvent)=>{if(e.key===DANIIL_FAVORITE_MOMENT_KEY||e.key===null)refresh()}
  refresh();window.addEventListener(DANIIL_FAVORITE_EVENT,refresh);window.addEventListener("storage",sync)
  return ()=>{window.removeEventListener(DANIIL_FAVORITE_EVENT,refresh);window.removeEventListener("storage",sync)}
 },[interactive])
 function setFavorite(key:string){
  try{if(key)localStorage.setItem(DANIIL_FAVORITE_MOMENT_KEY,key);else localStorage.removeItem(DANIIL_FAVORITE_MOMENT_KEY);setFavoriteKey(key);window.dispatchEvent(new Event(DANIIL_FAVORITE_EVENT));setFavoriteStatus(key?"Сценарий закреплён в этом браузере.":"Закрепление снято.")}
  catch{setFavoriteStatus("Не удалось изменить закрепление.")}
 }

 const [momentOverview,setMomentOverview]=useState(false)
 const [momentCopyStatus,setMomentCopyStatus]=useState("")
 useEffect(()=>{setMomentOverview(false);setMomentCopyStatus("")},[momentKey])
 const momentSteps=moment?[moment.feedback,moment.next,...(moment.reflection?[moment.reflection]:[])]:[]
 const momentPassage=moment?referenceDestination(moment.reference):null
 const [feedback,setFeedback]=useState(""),[feedbackRevision,setFeedbackRevision]=useState(0)
 const reactionButton=useRef<HTMLButtonElement>(null)
 const [feedbackVisible,setFeedbackVisible]=useState(false)
 const [keepFeedback,setKeepFeedback]=useState(false)
 useEffect(()=>{if(!feedback){setFeedbackVisible(false);return}setFeedbackVisible(true);const id=window.setTimeout(()=>setFeedbackVisible(false),feedback.length>75?8500:4200);return ()=>window.clearTimeout(id)},[feedback,feedbackRevision])
 const [paused,setPaused]=useState(false)
 const seen=useRef<string|null>(null),timer=useRef<number|undefined>(undefined),sequence=useRef(0)
 const stop=useCallback(()=>{sequence.current++;if(timer.current!==undefined)window.clearTimeout(timer.current);timer.current=undefined;setMotion(null);setLoaded(false)},[])
 useEffect(()=>{
  const unsubscribe=subscribeMotion((allowed,shown)=>{setEnabled(allowed);setPageVisible(shown)})
  const unobserve=element.current?subscribePortrait(element.current,setVisible):()=>{}
  return ()=>{unsubscribe();unobserve()}
 },[])
 useEffect(()=>{setGreetingIndex(0);setChosen(null);setFeedback("");setKeepFeedback(false);setManualOpen(false);setMomentKey("");setMomentStep(0)},[pathname,rolePortrait])
 const permitted=!paused&&canAnimateMascot({enabled,visible,pageVisible})
 const active=permitted&&!speaking?motion:null
 const base=active?expressionFor(active.id):null
 const useSupport=supportPortrait||journeyPortrait
 const roleGesture=rolePortrait?roleGestures[rolePortrait]:undefined
 const data=base&&rolePortrait&&active?.id===roleGesture?{...base,asset:`/img/daniil-role-${rolePortrait}.gif`,duration:1440}:base&&useSupport&&active?.id==="encourage"?{...base,asset:"/img/daniil-support-heart.gif",duration:1440}:base&&journeyPortrait&&active?.id==="discover"?{...base,asset:"/img/daniil-map.gif",duration:1600}:base
 const play=useCallback((id:ExpressionId)=>{
  if(!permitted||speaking)return
  if(timer.current!==undefined)window.clearTimeout(timer.current)
  setLoaded(false);setMotion({id,sequence:++sequence.current})
  const e=expressionFor(id)
  timer.current=window.setTimeout(stop,e.asset||roleGesture===id?6500:e.duration)
 },[permitted,speaking,stop,roleGesture])
 const choose=(id:ExpressionId,label:string)=>{setKeepFeedback(false);setChosen(id);setFeedback(label);setFeedbackRevision(n=>n+1);play(id)}
 const desired=gesture||roleGesture||(waveOnView?"hello":null)
 const pose=interactive&&chosen?chosen:desired
 const portrait=rolePortrait&&pose===roleGesture?`/img/daniil-role-${rolePortrait}-still.webp`:pose==="read"?"/img/daniil-reading-still.webp":pose==="discover"?(journeyPortrait?"/img/daniil-map-still.webp":"/img/daniil-discover-still.webp"):pose==="think"?"/img/daniil-thinking-still.webp":pose==="encourage"?(useSupport?"/img/daniil-support-heart-still.webp":"/img/daniil-encourage-still.webp"):pose==="quiet"?"/img/daniil-quiet-still.webp":fallback
 const token=desired?desired+":"+(rolePortrait||"classic")+":"+gestureKey:null
 useEffect(()=>{
  if(!permitted||speaking){stop();return}
  if((!interactive||(prefsReady&&autoGreeting))&&desired&&shouldPlayExpression({permitted,speaking,token,seen:seen.current})){
   seen.current=token;play(desired)
  }
 },[permitted,speaking,desired,token,play,stop,interactive,autoGreeting,prefsReady])
 useEffect(()=>()=>{if(timer.current!==undefined)window.clearTimeout(timer.current)},[])
 const onLoad=()=>{
  if(!active||!data||loaded||active.sequence!==sequence.current)return
  if(timer.current!==undefined)window.clearTimeout(timer.current)
  setLoaded(true);timer.current=window.setTimeout(stop,data.duration)
 }
 return <div ref={element} className={s.livingPortrait+" "+className} data-living={!!(loaded&&data?.asset)} data-interactive={interactive} data-speaking={speaking&&permitted} data-reaction={active?.id||undefined}>
  <img key={data&&!data.asset?active?.sequence:"still"} className={s.livingStill} src={portrait} alt="" width="160" height="160" decoding="async" loading="lazy" draggable={false}/>
  {data?.asset&&active&&<img key={active.sequence} className={s.livingWave} src={data.asset} alt="" width="160" height="160" onLoad={onLoad} onError={()=>{if(active.sequence===sequence.current)stop()}} decoding="async" fetchPriority="low" draggable={false}/>}
  {active?.id==="celebrate"&&<span className={s.joySparkles} aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i></span>}
  {interactive&&<button type="button" className={s.waveButton} onClick={()=>{if(active||speaking)return;setMomentKey("");choose(greeting.id,greeting.feedback);if(quickMode==="context")setGreetingIndex(i=>(i+1)%orderedGreetings.length)}} title={feedback||"Выбери следующую реакцию Даниила"} aria-busy={!!active} aria-disabled={!!active||speaking} aria-label={active?"Даниил выполняет реакцию":speaking?"Даниил говорит":greeting.id==="hello"?"Помахать мультяшному Даниилу":greeting.label}>{active?(greetings.find(g=>g.id===active.id)?.feedback||"Даниил") :greeting.label}</button>}
  {interactive&&<div style={{display:"grid",gap:4,justifyItems:"center",position:"relative",zIndex:4}}>
   <button type="button" ref={reactionButton} className={s.waveButton} aria-expanded={manualOpen} onClick={()=>setManualOpen(v=>!v)}>{manualOpen?"Скрыть реакции":"Выбрать реакцию"}</button>
   {manualOpen&&<select aria-label="Реакция мультяшного Даниила" value="" disabled={!!active||speaking} onChange={event=>{const selected=availableMoments.find(g=>g.key===event.target.value)||orderedGreetings.find(g=>g.id===event.target.value);if(selected){setMomentKey("key" in selected&&typeof selected.key==="string"?selected.key:"");setMomentStep(0);choose(selected.id,selected.feedback);setManualOpen(false);requestAnimationFrame(()=>reactionButton.current?.focus({preventScroll:true}))}}} style={{maxWidth:"100%",fontSize:".75rem",background:"var(--card)",color:"var(--ink)",border:"1px solid var(--line)",borderRadius:8,padding:4}}>
    <option value="" disabled>Выбери действие</option><optgroup label="Реакции">{orderedGreetings.map(g=><option key={g.id} value={g.id}>{g.label}</option>)}</optgroup><optgroup label="Маленькие шаги">{availableMoments.map(g=><option key={g.key} value={g.key}>{g.label}</option>)}</optgroup>
   </select>}
  </div>}
  {interactive&&(moment||favoriteKey||favoriteStatus)&&<div data-ci-favorite-moment="326" style={{display:"grid",gap:4,maxWidth:"min(100%,220px)"}}>{favorite&&!moment&&<button type="button" className={s.waveButton} disabled={!!active||speaking} onClick={()=>{setMomentKey(favorite.key);setMomentStep(0);choose(favorite.id,favorite.feedback);setManualOpen(false)}}>Закреплённый сценарий: {favorite.label}</button>}{moment&&<button type="button" className={s.waveButton} aria-pressed={favoriteKey===moment.key} onClick={()=>setFavorite(favoriteKey===moment.key?"":moment.key)}>{favoriteKey===moment.key?"Снять закрепление":"Закрепить сценарий"}</button>}{!moment&&favoriteKey&&<button type="button" className={s.waveButton} onClick={()=>setFavorite("")}>Убрать закреплённый сценарий</button>}{favoriteStatus&&<small role="status">{favoriteStatus}</small>}</div>}
  {interactive&&moment&&<div style={{display:"grid",gap:6,width:"min(100%,220px)",padding:8,border:"1px solid var(--line)",borderRadius:12,background:"var(--card)",color:"var(--ink)",fontSize:".78rem",overflowWrap:"anywhere"}}><strong>{moment.label}</strong><small>Шаг {momentStep+1} из {momentSteps.length}</small><p style={{margin:0}} aria-live="polite">{momentSteps[momentStep]}</p><progress max={momentSteps.length} value={momentStep+1} aria-label="Шаги выбранного сценария"/><details data-ci-moment-overview="296" open={momentOverview} onToggle={e=>setMomentOverview(e.currentTarget.open)}><summary style={{cursor:"pointer"}}>Все шаги сценария</summary><ol style={{paddingInlineStart:20,margin:"6px 0"}}>{momentSteps.map((step,i)=><li key={i} style={{marginBottom:6}}><button type="button" className={s.waveButton} aria-current={i===momentStep?"step":undefined} disabled={speaking||!!active} onClick={()=>{setMomentStep(i);choose(moment.id,momentSteps[i])}} style={{width:"100%",textAlign:"start",whiteSpace:"normal"}}>Шаг {i+1}: {step}</button></li>)}</ol><button type="button" data-ci-copy-moment-step="331" className={s.waveButton} onClick={async()=>{try{await navigator.clipboard.writeText(momentSteps[momentStep]+"\n"+moment.reference);setMomentCopyStatus("Текущий шаг скопирован.")}catch{setMomentCopyStatus("Копирование недоступно.")}}}>Копировать текущий шаг</button><button type="button" className={s.waveButton} onClick={async()=>{try{await navigator.clipboard.writeText([moment.label,...momentSteps.map((step,i)=>(i+1)+". "+step),moment.reference].join("\n"));setMomentCopyStatus("Сценарий скопирован.")}catch{setMomentCopyStatus("Не удалось скопировать. Можно выделить шаги вручную.")}}}>Копировать все шаги</button><small role="status">{momentCopyStatus}</small></details><small>{moment.reference}</small>{momentPassage&&<a data-ci-moment-scripture="291" className={s.waveButton} href={momentPassage.href} style={{textAlign:"center",textDecoration:"none"}}>Открыть место в Библии →</a>}<button type="button" className={s.waveButton} disabled={speaking||!!active} onClick={()=>{const step=(momentStep+1)%momentSteps.length;setMomentStep(step);choose(moment.id,momentSteps[step])}}>{momentStep+1<momentSteps.length?"Следующий шаг":"Начать сначала"}</button>{momentStep>0&&<button type="button" className={s.waveButton} disabled={speaking||!!active} onClick={()=>{const step=momentStep-1;setMomentStep(step);choose(moment.id,momentSteps[step])}}>Предыдущий шаг</button>}<button type="button" className={s.waveButton} onClick={()=>{setMomentKey("");setFeedback("");requestAnimationFrame(()=>reactionButton.current?.focus({preventScroll:true}))}}>Завершить</button><button type="button" className={s.waveButton} onClick={()=>{setMomentKey("");setFeedback("");setManualOpen(true);requestAnimationFrame(()=>reactionButton.current?.focus({preventScroll:true}))}}>Выбрать другой сценарий</button></div>}
  {interactive&&!moment&&chosen&&feedback&&<div data-ci-daniil-replay="266" style={{display:"grid",gap:5,justifyItems:"center",maxWidth:"min(100%,220px)"}}><button type="button" className={s.waveButton} aria-expanded={keepFeedback} onClick={()=>setKeepFeedback(v=>!v)}>{keepFeedback?"Скрыть подсказку":"Последняя подсказка"}</button>{keepFeedback&&<div style={{padding:8,borderRadius:12,border:"1px solid var(--line)",background:"var(--card)",color:"var(--ink)",fontSize:".78rem",overflowWrap:"anywhere"}}><p style={{margin:0}}>{feedback}</p><button type="button" className={s.waveButton} disabled={speaking||!!active||!permitted} onClick={()=>play(chosen)}>Повторить жест</button></div>}</div>}
  {interactive&&<div data-ci-daniil-preferences="271" style={{display:"grid",gap:5,justifyItems:"center",maxWidth:"min(100%,220px)"}}><button type="button" className={s.waveButton} aria-expanded={preferencesOpen} onClick={()=>setPreferencesOpen(v=>!v)}>{preferencesOpen?"Скрыть настройки":"Настроить Даниила"}</button>{preferencesOpen&&<div style={{display:"grid",gap:6,padding:8,border:"1px solid var(--line)",borderRadius:12,background:"var(--card)",color:"var(--ink)",fontSize:".78rem"}}><label>Быстрое действие<select value={quickMode} onChange={e=>{const value=e.target.value;if(value==="context"||orderedGreetings.some(g=>g.id===value)){setQuickMode(value as "context"|ExpressionId);setGreetingIndex(0)}}} style={{display:"block",maxWidth:"100%",font:"inherit",background:"var(--card)",color:"var(--ink)"}}><option value="context">По разделу (сменяются)</option>{orderedGreetings.map(g=><option key={g.id} value={g.id}>{g.label}</option>)}</select></label><label><input type="checkbox" checked={autoGreeting} onChange={e=>{setAutoGreeting(e.target.checked);if(!e.target.checked)stop()}}/> Автоматические жесты</label><div data-ci-daniil-device-prefs="301" style={{display:"grid",gap:6}}><button type="button" className={s.waveButton} disabled={!prefsReady} onClick={savePreferences}>Запомнить настройки</button><button type="button" className={s.waveButton} disabled={!prefsReady} onClick={clearPreferences}>Вернуть настройки по умолчанию</button><small>{prefsSaved?"Есть сохранённый профиль. Новые изменения сохраняются только кнопкой.":"Пока действуют только в открытом персонаже."} Настройки остаются в этом браузере и не зависят от аккаунта.</small><small role="status">{prefsStatus}</small></div></div>}</div>}
  {interactive&&enabled&&<button type="button" className={s.motionPause} aria-label={paused?"Разрешить движение Даниила":"Остановить движение Даниила"} aria-pressed={paused} onClick={()=>{if(!paused)stop();setPaused(v=>!v);if(!chosen)setFeedback(paused?"Движение разрешено.":"Движение остановлено; подсказки остаются доступны.")}}>{paused?"Продолжить":"Пауза"}</button>}
  {interactive&&!moment&&!keepFeedback&&<span role="status" aria-live="polite" style={feedbackVisible?{position:"absolute",bottom:"100%",left:"50%",transform:"translateX(-50%)",maxWidth:"min(220px,75vw)",width:"max-content",padding:"5px 9px",fontSize:".7rem",lineHeight:1.35,background:"var(--card)",color:"var(--ink)",border:"1px solid var(--line)",borderRadius:12,boxShadow:"0 3px 12px #00000014",pointerEvents:"none",zIndex:3}:{position:"absolute",width:1,height:1,overflow:"hidden",clipPath:"inset(50%)"}}>{feedbackVisible?feedback:""}</span>}
 </div>
}
