"use client"
import GuideVoice from "./GuideVoice"
import Link from "next/link"
import AdventureCheckpoint from "./AdventureCheckpoint"
import {expressionForPose} from "./mascot-expressions.mjs"
import LivingDaniil from "./LivingDaniil"
import {COMPANION_KEY,COMPANION_EVENT,DAILY_URL,cleanCompanion,companionMood,preferredMoments,type Companion} from "./mascot-daily.mjs"
import {useEffect,useRef,useState,type CSSProperties,type PointerEvent,type KeyboardEvent as ReactKeyboardEvent} from "react"
import {usePathname,useSearchParams} from "next/navigation"
import {guideFor as baseGuideFor,guideReply,sections,type GuideContext} from "@/lib/guide-context.mjs"
import {QUEST_URL} from "./mascot-quests.mjs"
import {mascotContext,mascotSections,autoMomentAllowed,chooseMoment,moments,invitationSide,ADVENTURE_URL,mascotPose} from "./mascot-journey.mjs"
function guideFor(path:string,section?:string,source?:string):GuideContext {
  if(path==="/bible"&&(!section||section==="bible-companion"))return {title:"Читаем Слово вместе!",text:"Выбери стих, открой контекст и ответь на вопрос. Я буду рядом на каждом шаге.",label:"Читать с Даниилом",href:"/bible?guide=daniil#bible-companion",image:2}
  const upgraded=mascotContext(path,section,source);if(upgraded)return upgraded
  if(path==="/academy")return {title:"Школа единения со Христом",text:"Выбери школу и учись в своём темпе. Здесь есть учебные программы, Библия, тесты и достижения.",label:"Учебные программы",href:"/academy?section=programs",image:2}
  if(path==="/bible")return {title:"Читаем Слово вместе!",text:"Выбирай книгу и главу, сравнивай переводы, отмечай прочитанное. Регистрация не нужна; избранное аккаунта доступно после входа.",label:"Планы чтения",href:"/reading-plans",image:2}
  return baseGuideFor(path,section)
}

import s from "./DaniilGuide.module.css"
import dynamic from "next/dynamic"
const DaniilDialogue=dynamic(()=>import("./DaniilDialogue"),{ssr:false,loading:()=> <p>Загружаем диалог…</p>})
import {DIALOGUE_EVENT} from "./mascot-dialogue.mjs"
const GuideRecording=dynamic(()=>import("./GuideRecording"),{ssr:false})
import {SUPPORT_URL,supportReply} from "./support-answers.mjs"
import {advanceReplay, readReplay, stopReplay, REPLAY_TOPICS, TOUR_EVENT, TOUR_URL, INVITE_COUNT} from "./site-tour-replay.mjs"

// Contextual portraits reuse the same character's original illustrations and finite gestures.
import type {DaniilRole} from "./LivingDaniil"
type GuideRole={label:string;scene:string;portrait:string;rolePortrait?:DaniilRole;gesture?:ReturnType<typeof expressionForPose>;journeyPortrait?:boolean;supportPortrait?:boolean}
function guideRole(path:string,source="",section=""):GuideRole{
 const key=path+" "+source+" "+section
 if(path==="/bible"||["/audio-bible","/bible-","/verse-memory","/favorite-verses","/reading-plans","/word"].some(prefix=>path.startsWith(prefix)))return {label:"Спутник по Писанию",scene:"bible",portrait:"/img/daniil-reading-still.webp",gesture:"read"}
 if(path.startsWith("/academy")||path.startsWith("/school"))return {label:"Наставник в школе",scene:"school",portrait:"/img/daniil-role-teacher-still.webp",rolePortrait:"teacher"}
 if(/garden/.test(key))return {label:"Друг в саду добра",scene:"garden",portrait:"/img/daniil-role-garden-still.webp",rolePortrait:"garden"}
 if(/creative|workshop/.test(key))return {label:"Творческий напарник",scene:"creative",portrait:"/img/daniil-role-artist-still.webp",rolePortrait:"artist"}
 if(/quiz/.test(key))return {label:"Напарник в викторине",scene:"games",portrait:"/img/daniil-celebrate.webp",gesture:"celebrate"}
 if(path.startsWith("/activities")||path.startsWith("/games")||/adventure|quest|daniil-play/.test(key))return {label:"Напарник в приключениях",scene:"games",portrait:"/img/daniil-map-still.webp",gesture:"discover",journeyPortrait:true}
 if(path.startsWith("/account")||path.startsWith("/journal"))return {label:"Друг в твоём пространстве",scene:"personal",portrait:"/img/daniil-card-journal.webp",gesture:"encourage",supportPortrait:true}
 if(/prayer/.test(key)||path.startsWith("/questions")||path.startsWith("/contact")||path.startsWith("/community"))return {label:"Внимательный собеседник",scene:"prayer",portrait:"/img/daniil-role-prayer-still.webp",rolePortrait:"prayer"}
 if(path.startsWith("/books")||path.startsWith("/read")||path.startsWith("/blog")||path.startsWith("/topics"))return {label:"Проводник по библиотеке",scene:"library",portrait:"/img/daniil-card-books-still.webp",gesture:"read"}
 if(path.startsWith("/media"))return {label:"Проводник по медиатеке",scene:"media",portrait:"/img/daniil-card-media.webp",gesture:"think"}
 if(path.startsWith("/ministry")||path.startsWith("/sermons")||path.startsWith("/invite")||path.startsWith("/my-testimonies"))return {label:"Спутник в служении",scene:"ministry",portrait:"/img/daniil-card-ministry-still.webp",gesture:"encourage"}
 return {label:"Твой проводник по сайту",scene:"home",portrait:mascotPose(0),gesture:"hello"}
}
// Two relevant destinations, rather than a long generic list. All are existing routes.
const sceneActions:Record<string,{label:string;href:string}[]>={
 home:[{label:"Открыть Библию",href:"/bible"},{label:"Играть с Даниилом",href:"/activities#daniil-play"},{label:"Слово дня",href:"/word"}],
 bible:[{label:"Планы чтения",href:"/reading-plans"},{label:"Викторина",href:"/?quiz=open"},{label:"Слово дня",href:"/word"}],
 school:[{label:"Учебные программы",href:"/academy?section=programs"},{label:"Читать Библию",href:"/bible"},{label:"Викторина",href:"/?quiz=open"}],
 games:[{label:"Викторина",href:"/?quiz=open"},{label:"Библейское путешествие",href:"/activities#daniil-play"},{label:"Сад добра",href:"/activities?view=garden"}],
 garden:[{label:"Слово дня",href:"/word"},{label:"Молитвенные нужды",href:"/questions#prayers"}],
 creative:[{label:"Игровая зона",href:"/activities"},{label:"Сад добра",href:"/activities?view=garden"}],
 personal:[{label:"Моё пространство",href:"/account?view=feed"},{label:"Слово дня",href:"/word"},{label:"Читать Библию",href:"/bible"}],
 prayer:[{label:"Молитвенные нужды",href:"/questions#prayers"},{label:"Слово дня",href:"/word"},{label:"Моё пространство",href:"/account?view=feed"}],
 library:[{label:"Мои книги",href:"/books"},{label:"Читать Библию",href:"/bible"},{label:"Слово дня",href:"/word"}],
 media:[{label:"Фотогалерея",href:"/gallery"},{label:"Мои свидетельства",href:"/my-testimonies"}],
 ministry:[{label:"Мои свидетельства",href:"/my-testimonies"},{label:"Фотогалерея",href:"/gallery"},{label:"Медиатека",href:"/media"}]
}
const visitorIntents=[{"label":"Хочу разобраться","title":"Давай разберёмся","text":"Начнём с Писания: открой главу, прочитай контекст и сформулируй свой вопрос.","href":"/bible","link":"Открыть Библию","image":2},{"label":"Нужна минутка тишины","title":"Можно остановиться","text":"Не нужно спешить. Можно прочитать Слово дня или просто сделать паузу.","href":"/word","link":"Слово дня","image":3},{"label":"Хочу что-то новое","title":"Небольшое приключение","text":"Давай попробуем библейскую игру. Здесь можно ошибаться, пробовать снова и учиться.","href":"/activities#daniil-play","link":"Играть с Даниилом","image":6},{"label":"Хочу поблагодарить","title":"Есть повод для благодарности","text":"Давай вспомним одно хорошее событие и прочитаем Слово дня.","href":"/word","link":"Открыть Слово дня","image":6},{"label":"Мне трудно сосредоточиться","title":"Один маленький шаг","text":"Выбери один стих. Не нужно успевать всё сразу.","href":"/bible","link":"Читать один стих","image":3},{"label":"Хочу поддержать кого-то","title":"Добро начинается с малого","text":"Можно помолиться о человеке или написать ему доброе слово.","href":"/questions#prayers","link":"Молитвенные нужды","image":1},{"label":"У меня есть вопрос о вере","title":"Вопросы помогают учиться","text":"Исследуем Писание и контекст. Не обязательно сразу знать ответ.","href":"/bible?guide=daniil#bible-companion","link":"Исследовать Писание","image":4}]
const PREF="christinyou-daniil-guide-v1"
const FLOAT_PREF="christinyou-daniil-floating-v1"
const INVITE_KEY="christinyou-guide-invites-v1"
const invites:GuideContext[]=[
 {title:"Бросаю тебе дружеский вызов!",text:"Давай проверим, как хорошо ты знаешь Библию. Ошибаться можно — главное учиться!",label:"Пройти викторину",href:"/?quiz=open",image:1},
 {title:"Минутка со Словом",text:"Давай прочитаем Слово дня, поразмышляем и вместе помолимся.",label:"Читать Слово дня",href:"/word",image:2},
 {title:"Откроем Библию?",text:"Выбери главу и сохрани стих, который особенно тронет тебя.",label:"Открыть Библию",href:"/bible",image:2},
 {title:"Пойдём знакомиться!",text:"В нашем христианском пространстве можно найти размышления, свидетельства и молитвы.",label:"Моё пространство",href:"/account?view=feed",image:0},
 {title:"Первый шаг с Иисусом",text:"Хочешь разобраться в основах? Давай начнём с Евангелия.",label:"Школа для новообращённых",href:"/academy?section=programs&course=new",image:0},
 {title:"Хочу рассказать историю",text:"Почитай, как Господь вёл меня. Выбирай любую историю.",label:"Мои свидетельства",href:"/my-testimonies",image:1}
]
const replayInvites:Record<string,GuideContext>={
  quiz:invites[0],daily:invites[1],bible:invites[2],
  prayer:{title:"Помолимся друг за друга?",text:"Загляни в молитвенные нужды, чтобы попросить о молитве или поддержать кого-то.",label:"Молитвенные нужды",href:"/questions#prayers",image:3},
  community:invites[3]
}
const SEEN_KEY="christinyou-daniil-moments-v2"
function nextInvite(path:string,section=""){
  let seen:string[]=[]
  try{const parsed=JSON.parse(sessionStorage.getItem(SEEN_KEY)||"[]");if(Array.isArray(parsed))seen=parsed.filter(x=>typeof x==="string")}catch{}
  let prefs=cleanCompanion(null)
  try{prefs=cleanCompanion(JSON.parse(localStorage.getItem(COMPANION_KEY)||"null"))}catch{}
  const choice=chooseMoment(path,section,seen,Math.random,preferredMoments(prefs))
  try{sessionStorage.setItem(SEEN_KEY,JSON.stringify(seen.includes(choice.id)?[choice.id]:[...seen,choice.id].slice(-moments.length)))}catch{}
  return choice
}
const pose=mascotPose
function blocked(){
  return document.hidden||document.querySelector("#daniil-adventure[open],#daniil-today[open],#daniil-expressions[open],#daniil-quests[open],#bible-companion [data-no-sound],[data-play-focused],[data-adventure-checkpoint],dialog[open],.ci-appearance[open],.qz-peek,.burger__panel:not([hidden]),input:focus,textarea:focus,[contenteditable=true]:focus")||Array.from(document.querySelectorAll<HTMLMediaElement>("audio,video")).some(m=>!m.paused&&!m.ended)
}
function invitationPref(){try{return localStorage.getItem(INVITE_KEY)||"off"}catch{return "off"}}
function invitationCount(){try{return Number(sessionStorage.getItem(INVITE_COUNT)||0)}catch{return 99}}

const POSITION="christinyou-guide-position-v1", SIZE=54, EDGE=12
type Point={x:number;y:number}
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v))
function bounds(){return {x:Math.max(1,window.innerWidth-SIZE-2*EDGE),y:Math.max(1,window.innerHeight-SIZE-EDGE-(window.innerWidth<640?88:EDGE))}}
function fromRatio(p:Point){const b=bounds();return {x:Math.round(EDGE+clamp(p.x,0,1)*b.x),y:Math.round(EDGE+clamp(p.y,0,1)*b.y)}}
function toRatio(p:Point){const b=bounds();return {x:clamp((p.x-EDGE)/b.x,0,1),y:clamp((p.y-EDGE)/b.y,0,1)}}
function valid(p:unknown):p is Point{return !!p&&typeof p==="object"&&Number.isFinite((p as Point).x)&&Number.isFinite((p as Point).y)}
const livingRoute=[
 {id:"scripture",label:"Исследовать Писание",description:"Открыть связи между библейскими темами",href:"/bible?guide=daniil#bible-companion"},
 {id:"expedition",label:"Закрепить в приключении",description:"Пройти библейские задания",href:"/activities#bible-expedition"},
 {id:"studio",label:"Создать свою атмосферу",description:"Настроить эффект в студии оформления",href:""},
 {id:"daily",label:"Продолжить свой день",description:"Личные занятия и размышления",href:DAILY_URL}
] as const
const ROUTE_PROGRESS="christinyou-living-route-v40"
function LivingRoute({onNavigate}:{onNavigate:()=>void}){
 const [done,setDone]=useState<string[]>([])
 useEffect(()=>{try{const data:unknown=JSON.parse(sessionStorage.getItem(ROUTE_PROGRESS)||"[]");if(Array.isArray(data))setDone(livingRoute.filter(item=>data.includes(item.id)).map(item=>item.id))}catch{}},[])
 function save(next:string[]){setDone(next);try{sessionStorage.setItem(ROUTE_PROGRESS,JSON.stringify(next))}catch{}}
 return <details className={s.settings}><summary>Мой живой маршрут · {done.length} из {livingRoute.length}</summary><div style={{display:"grid",gap:10,marginTop:10}}>
 <progress aria-label="Отмеченные шаги маршрута" value={done.length} max={livingRoute.length} style={{width:"100%",accentColor:"var(--accent)"}}/>
 {livingRoute.map(item=><div key={item.id} style={{display:"grid",gap:5,padding:10,border:"1px solid var(--line)",borderRadius:14,background:"var(--card)"}}><strong>{item.label}</strong><small>{item.description}</small><div style={{display:"flex",flexWrap:"wrap",gap:6,alignItems:"center"}}>{item.href?<Link className={s.guideChip} href={item.href} onClick={onNavigate}>Открыть →</Link>:<button type="button" className={s.guideChip} onClick={()=>{onNavigate();requestAnimationFrame(()=>window.dispatchEvent(new Event("ci-studio-open")))}}>Открыть студию →</button>}<label style={{display:"inline-flex",gap:5,alignItems:"center",minHeight:44}}><input type="checkbox" checked={done.includes(item.id)} onChange={e=>save(e.target.checked?[...done,item.id]:done.filter(id=>id!==item.id))}/> Готово</label></div></div>)}
 <small>Отмечай шаги в любом порядке. Прогресс хранится только в текущем сеансе браузера.</small><button type="button" className={s.guideChip} onClick={()=>save([])}>Начать маршрут заново</button></div></details>
}
export default function DaniilGuide(){
  const path=usePathname(),params=useSearchParams(),source=params.get("source")||params.get("view")||""
  const management=path.startsWith("/admin")||path.startsWith("/api")||(path==="/media"&&params.get("manage")==="1")
  const [context,setContext]=useState<GuideContext>(()=>guideFor(path))
  const [reply,setReply]=useState<GuideContext|null>(null),[question,setQuestion]=useState("")
  const [companion,setCompanion]=useState<Companion>(()=>cleanCompanion(null)),[speaking,setSpeaking]=useState(false)
  useEffect(()=>{const load=()=>{try{setCompanion(cleanCompanion(JSON.parse(localStorage.getItem(COMPANION_KEY)||"null")))}catch{}};load();addEventListener(COMPANION_EVENT,load);addEventListener("storage",load);return()=>{removeEventListener(COMPANION_EVENT,load);removeEventListener("storage",load)}},[])
  const mood=companionMood(companion)
  const [dialogue,setDialogue]=useState(false)
  const [posePreview,setPosePreview]=useState(0),[gestureReplay,setGestureReplay]=useState(0),[motionAllowed,setMotionAllowed]=useState(false)
  useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: no-preference)");const update=()=>setMotionAllowed(media.matches&&document.documentElement.dataset.motion==="on");const observer=new MutationObserver(update);observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]});media.addEventListener("change",update);update();return()=>{observer.disconnect();media.removeEventListener("change",update)}},[])
  useEffect(()=>{setPosePreview(0)},[path,source,reply,dialogue])
  const [wideGuide,setWideGuide]=useState(false)
  const [open,setOpen]=useState(false),[auto,setAuto]=useState(false),[ready,setReady]=useState(false),[peek,setPeek]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const messageRef=useRef<HTMLDivElement>(null)
  useEffect(()=>{if(reply&&open)messageRef.current?.scrollIntoView({block:"nearest",behavior:"instant"})},[reply,open])
  const [floating,setFloating]=useState(false),[hasMenu,setHasMenu]=useState(false)
  useEffect(()=>{setHasMenu(!!document.querySelector(".burger__btn"))},[path])
  const showFloating=floating||!hasMenu
  useEffect(()=>{try{const saved=localStorage.getItem(FLOAT_PREF);setFloating(saved===null?innerWidth>=640:saved!=="off")}catch{}},[])
  function toggleFloating(){const next=!floating;setFloating(next);setPeek(false);setInvitation(null);try{localStorage.setItem(FLOAT_PREF,next?"on":"off")}catch{}}
  function restoreFocus(){requestAnimationFrame(()=>{if(showFloating)trigger.current?.focus();else document.querySelector<HTMLElement>(".burger__btn")?.focus()})}
  const [invitation,setInvitation]=useState<GuideContext|null>(null),[invitePref,setInvitePref]=useState("off")
  const [replayRevision,setReplayRevision]=useState(0),[replayInvitation,setReplayInvitation]=useState(false)
  const openRef=useRef(false),invitationRef=useRef(false),lastInteraction=useRef(0),activeSection=useRef("")
  const [inviteHeld,setInviteHeld]=useState(false)
  const suggestion=()=>nextInvite(path,activeSection.current)
  useEffect(()=>{openRef.current=open;if(open)setInvitation(null);else {setDialogue(false);setPosePreview(0)}},[open])
  useEffect(()=>{const openGuide=()=>{setDialogue(false);setReply(null);setPeek(false);setInvitation(null);setOpen(true);requestAnimationFrame(()=>document.getElementById("daniil-guide-title")?.focus())};window.addEventListener("ci-daniil-open",openGuide);return()=>window.removeEventListener("ci-daniil-open",openGuide)},[path])
  useEffect(()=>{const begin=()=>{setReply(null);setDialogue(true);setPeek(false);setInvitation(null);setOpen(true)};window.addEventListener(DIALOGUE_EVENT,begin);return()=>window.removeEventListener(DIALOGUE_EVENT,begin)},[])
  useEffect(()=>{
    const refresh=()=>{const pref=invitationPref();setInvitePref(pref);if(pref==="off")setInvitation(null)}
    refresh();addEventListener("ci-guide-invites",refresh);addEventListener("storage",refresh)
    return()=>{removeEventListener("ci-guide-invites",refresh);removeEventListener("storage",refresh)}
  },[])
  useEffect(()=>{
    const update=()=>{setInvitation(null);setPeek(false);setOpen(false);setReplayRevision(n=>n+1)}
    window.addEventListener(TOUR_EVENT,update)
    return()=>window.removeEventListener(TOUR_EVENT,update)
  },[])
  useEffect(()=>{
    setInvitation(null)
    let replay=readReplay(sessionStorage)
    if(management||!ready||(!replay&&(!floating||invitePref==="off"||(innerWidth<640&&invitePref!=="often")))||!autoMomentAllowed(path))return
    const limit=invitePref==="often"?3:1
    let timeout:number|undefined
    const onInteraction=()=>{lastInteraction.current=Date.now()}
    const offer=()=>{
      replay=readReplay(sessionStorage)
      if(!replay&&(invitePref==="off"||invitationCount()>=limit))return
      if(replay&&replay.dueAt>Date.now()){timeout=window.setTimeout(offer,replay.dueAt-Date.now());return}
      if(openRef.current||invitationRef.current||blocked()||Date.now()-lastInteraction.current<2500){timeout=window.setTimeout(offer,replay?5000:12000);return}
      if(replay){
        setPeek(false);setReplayInvitation(true);setInvitation(replayInvites[REPLAY_TOPICS[replay.index]])
        const next=advanceReplay(sessionStorage)
        if(next)timeout=window.setTimeout(offer,Math.max(0,next.dueAt-Date.now()))
        return
      }
      try{sessionStorage.setItem(INVITE_COUNT,String(invitationCount()+1))}catch{return}
      setPeek(false);setReplayInvitation(false);setInvitation(nextInvite(path,activeSection.current))
      if(invitationCount()<limit)timeout=window.setTimeout(offer,180000)
    }
    timeout=window.setTimeout(offer,replay?Math.max(0,replay.dueAt-Date.now()):invitePref==="often"?18000:45000)
    addEventListener("pointerdown",onInteraction,{passive:true});addEventListener("keydown",onInteraction);addEventListener("scroll",onInteraction,{passive:true})
    return()=>{if(timeout!==undefined)clearTimeout(timeout);removeEventListener("pointerdown",onInteraction);removeEventListener("keydown",onInteraction);removeEventListener("scroll",onInteraction)}
  },[path,management,invitePref,ready,replayRevision,floating])
  useEffect(()=>{invitationRef.current=!!invitation;setInviteHeld(false)},[invitation])
  useEffect(()=>{if(!invitation||inviteHeld)return;const t=window.setTimeout(()=>setInvitation(null),replayInvitation?22000:18000);return()=>clearTimeout(t)},[invitation,replayInvitation,inviteHeld])
  function finishTourInvites(){stopReplay(sessionStorage);setInvitation(null);window.dispatchEvent(new Event(TOUR_EVENT))}
  function changeInvites(pref:string){try{localStorage.setItem(INVITE_KEY,pref)}catch{}if(pref==="off"){stopReplay(sessionStorage);setInvitation(null);setReplayRevision(n=>n+1)}setInvitePref(pref);window.dispatchEvent(new Event("ci-guide-invites"))}
  function stopInvites(){changeInvites("off")}

  const [position,setPosition]=useState<Point|null>(null),[viewport,setViewport]=useState({w:0,h:0}),[dragging,setDragging]=useState(false)
  const ratio=useRef<Point|null>(null),drag=useRef<{id:number;start:Point;origin:Point;moved:boolean}|null>(null),suppress=useRef(false)
  useEffect(()=>{
    const resize=()=>{setViewport({w:innerWidth,h:innerHeight});if(ratio.current)setPosition(fromRatio(ratio.current))}
    try{const saved:unknown=JSON.parse(localStorage.getItem(POSITION)||"null");if(valid(saved))ratio.current=saved}catch{}
    resize();addEventListener("resize",resize);return()=>removeEventListener("resize",resize)
  },[])
  function move(p:Point,save=false){const normalized=toRatio(p);ratio.current=normalized;setPosition(fromRatio(normalized));if(save)try{localStorage.setItem(POSITION,JSON.stringify(normalized))}catch{}}
  function reset(){ratio.current=null;setPosition(null);setPeek(false);try{localStorage.removeItem(POSITION)}catch{}}
  function startDrag(e:PointerEvent<HTMLButtonElement>){if(e.button!==0||!e.isPrimary)return;suppress.current=false;const box=e.currentTarget.getBoundingClientRect();drag.current={id:e.pointerId,start:{x:e.clientX,y:e.clientY},origin:{x:box.left,y:box.top},moved:false};e.currentTarget.setPointerCapture(e.pointerId)}
  function onDrag(e:PointerEvent<HTMLButtonElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.start.x,dy=e.clientY-d.start.y;if(!d.moved&&Math.hypot(dx,dy)<7)return;if(!d.moved){d.moved=true;setDragging(true);suppress.current=true;setPeek(false);setOpen(false);setInvitation(null)}move({x:d.origin.x+dx,y:d.origin.y+dy})}
  function endDrag(e:PointerEvent<HTMLButtonElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;drag.current=null;setDragging(false);if(d.moved&&ratio.current){try{localStorage.setItem(POSITION,JSON.stringify(ratio.current))}catch{};suppress.current=true}else suppress.current=false}
  function keyMove(e:ReactKeyboardEvent<HTMLButtonElement>){const directions:Record<string,Point>={ArrowLeft:{x:-24,y:0},ArrowRight:{x:24,y:0},ArrowUp:{x:0,y:-24},ArrowDown:{x:0,y:24}};if(e.key==="Home"){e.preventDefault();reset();return}const delta=directions[e.key];if(!delta)return;e.preventDefault();const box=e.currentTarget.getBoundingClientRect();move({x:box.left+delta.x,y:box.top+delta.y},true);setPeek(false)}
  function replyFor(value:string){
    const lower=value.toLocaleLowerCase("ru")
    const target=/telegram|телеграм/.test(lower)?"telegram":/tiktok|тикток|тик ток/.test(lower)?"video":/творчеств|мастерск|открытк/.test(lower)?"creative":/игров|игр[ау]|приключен/.test(lower)?"games":/вызов дня|ежедневн.*вызов/.test(lower)?"daily-challenge":/викторин|тест/.test(lower)?"quiz":/слово дня|стих дня/.test(lower)?"daily":null
    if(target){const found=moments.find(m=>m.id===target);if(found)return found}
    const result=supportReply(value);return result&&result.id!=="community"?result:guideReply(value,context)
  }
  useEffect(()=>{
    if(management)return
    let pref="manual";try{pref=localStorage.getItem(PREF)||"manual"}catch{}
    setAuto(pref==="tips");setReady(true);setContext(guideFor(path,location.hash.slice(1),source));setReply(null)
    let visited=false;try{visited=sessionStorage.getItem(PREF+path)==="seen";sessionStorage.setItem(PREF+path,"seen")}catch{}
    setPeek(pref==="tips"&&!visited&&innerWidth>=640&&autoMomentAllowed(path)&&!blocked())
    const watched=Object.keys({...sections,...mascotSections}).filter(k=>k.startsWith(path+"#")).map(k=>document.getElementById(k.split("#")[1])).filter((el):el is HTMLElement=>!!el)
    let timer:number|undefined
    const update=()=>{
      const mid=window.innerHeight*.37
      const active=watched.filter(el=>{const r=el.getBoundingClientRect();return r.top<=mid&&r.bottom>mid}).sort((a,b)=>a.getBoundingClientRect().height-b.getBoundingClientRect().height)[0]
      const nextSection=active?.id||location.hash.slice(1);if(nextSection===activeSection.current)return;activeSection.current=nextSection;setContext(guideFor(path,nextSection,source))
    }
    const onScroll=()=>{if(timer!==undefined)return;timer=window.setTimeout(()=>{timer=undefined;update()},180)}
    update();addEventListener("scroll",onScroll,{passive:true});addEventListener("hashchange",update);document.addEventListener("toggle",onScroll,true)
    const hideTip=window.setTimeout(()=>setPeek(false),10000)
    return()=>{removeEventListener("scroll",onScroll);removeEventListener("hashchange",update);document.removeEventListener("toggle",onScroll,true);if(timer!==undefined)clearTimeout(timer);clearTimeout(hideTip)}
  },[path,source,management])
  useEffect(()=>{if(!invitation&&!peek)return;const hush=()=>{if(blocked()){setInvitation(null);setPeek(false)}};document.addEventListener("focusin",hush);document.addEventListener("play",hush,true);document.addEventListener("visibilitychange",hush);document.addEventListener("toggle",hush,true);return()=>{document.removeEventListener("focusin",hush);document.removeEventListener("play",hush,true);document.removeEventListener("visibilitychange",hush);document.removeEventListener("toggle",hush,true)}},[invitation,peek])
  useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);restoreFocus()}};addEventListener("keydown",close);return()=>removeEventListener("keydown",close)},[open])
  if(!ready||management)return null
  if(!showFloating&&!open&&!invitation)return null
  const current=reply||context
  const role=guideRole(path,params.has("quiz")?"quiz":source,activeSection.current)
  const quickActions=(sceneActions[role.scene]||sceneActions.home).filter(action=>action.href!==current.href).slice(0,2)
  const previewGesture=posePreview===1?"hello":posePreview===2?"encourage":posePreview===3?"read":posePreview===4?"think":posePreview===5?"celebrate":posePreview===6?"discover":posePreview===7?"quiet":undefined
  const previewLabel=["Образ раздела","Приветствие","Поддержка","Читаем вместе","Размышление","Радость","Открытие","Тишина"][posePreview]
  const movedStyle:CSSProperties|undefined=position&&showFloating?{left:position.x,top:position.y,right:"auto",bottom:"auto"}:undefined
  const panelStyle:CSSProperties|undefined=position&&showFloating?(()=>{const w=Math.min(wideGuide&&viewport.w>=900?560:360,viewport.w-24),left=clamp(position.x+SIZE-w,EDGE,viewport.w-w-EDGE),above=position.y>viewport.h*.49;return above?{left,width:w,maxWidth:"calc(100vw - 24px)",bottom:viewport.h-position.y+8,top:"auto",maxHeight:Math.max(80,position.y-EDGE-8)}:{left,width:w,maxWidth:"calc(100vw - 24px)",top:position.y+SIZE+8,bottom:"auto",maxHeight:Math.max(80,viewport.h-position.y-SIZE-EDGE-8)}})():wideGuide&&viewport.w>=900?{width:560,maxWidth:"calc(100vw - 24px)"}:undefined
  const audioCategory=path.startsWith("/account")||path==="/journal"?"Мой аккаунт":path.startsWith("/read/story")||path==="/my-testimonies"?"Истории":path.startsWith("/ministry")||path==="/invite"?"Служение":path==="/questions"||path==="/community-testimonies"||path==="/contact"?"Сообщество":path==="/"||path==="/about"||path==="/guide"?"Знакомство":"Библиотека"
  function toggleTips(){const next=!auto;setAuto(next);setPeek(false);try{localStorage.setItem(PREF,next?"tips":"manual")}catch{}}
  return <>{invitation&&!open&&!dragging&&<aside className={s.invitation+" ci-daniil-invitation"} aria-label="Приглашение Даниила" data-side={invitationSide(position?.x??null,viewport.w)} data-no-sound onMouseEnter={()=>setInviteHeld(true)} onMouseLeave={e=>{if(!e.currentTarget.contains(document.activeElement))setInviteHeld(false)}} onFocus={()=>setInviteHeld(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setInviteHeld(false)}}>
    <LivingDaniil key={invitation.title} fallback={pose(invitation.image)} waveOnView={false} gesture={mood.id==="calm"?"quiet":expressionForPose(invitation.image)} className={s.invitationLiving}/>
    <div className={s.inviteCopy}><small>{mood.id==="calm"?"Тихая минутка":mood.id==="energetic"?"Новое приключение":"Даниил предлагает"}</small><strong>{invitation.title}</strong><p>{invitation.text}</p><a className={s.inviteLink} href={invitation.href} onClick={()=>setInvitation(null)}>{invitation.label} →</a><div className={s.inviteActions}><button type="button" onClick={()=>setInvitation(null)}>Не сейчас</button><button type="button" onClick={replayInvitation?finishTourInvites:stopInvites}>{replayInvitation?"Закончить экскурсию":"Отключить приглашения"}</button></div></div>
    <button className={s.inviteClose} type="button" aria-label="Закрыть приглашение" onClick={()=>setInvitation(null)}>×</button></aside>}<aside className={s.root} data-guide-scene={role.scene} style={movedStyle} data-moved={!!position&&showFloating} data-dragging={dragging} aria-label="Даниил — путеводитель" data-no-sound>
    {!open&&peek&&<button className={s.tip} style={panelStyle} type="button" onClick={()=>{setOpen(true);setPeek(false)}}><strong>{context.title}</strong><span>Показать подсказку Даниила →</span></button>}
    {open&&<section className={s.panel} style={panelStyle} aria-labelledby="daniil-guide-title">
      <header className={s.head}><img src={role.portrait} alt="" width="62" height="62"/><div><h2 id="daniil-guide-title" tabIndex={-1}>Даниил</h2><small>{role.label} · {mood.label.toLowerCase()}</small></div><button className={s.close} type="button" aria-label="Свернуть помощника" onClick={()=>{setOpen(false);restoreFocus()}}>×</button></header>
      <div className={s.content}>{viewport.w>=900&&<button type="button" className={s.guideChip} aria-pressed={wideGuide} onClick={()=>setWideGuide(v=>!v)}>{wideGuide?"Компактный вид":"Просторный вид"}</button>}
        {dialogue?<DaniilDialogue mood={companion.mood} onClose={()=>setDialogue(false)} onSuggestion={()=>{setDialogue(false);setReply(suggestion())}} onNavigate={()=>{setDialogue(false);setOpen(false)}}/>:<>
        <div ref={messageRef} className={s.message} aria-live="polite" style={{borderRadius:"22px 22px 22px 8px",padding:14,scrollMarginTop:86,background:"linear-gradient(145deg,color-mix(in srgb,var(--card),var(--guide-tint,var(--bg)) 19%),var(--card))"}}><div className={s.scene} key={current.title}><LivingDaniil fallback={posePreview===1?pose(0):posePreview===2?pose(1):posePreview===3?pose(2):posePreview===4?pose(4):posePreview===5?pose(6):posePreview===6?"/img/daniil-map-still.webp":posePreview===7?pose(3):reply?pose(current.image):role.portrait} waveOnView={false} speaking={speaking} rolePortrait={reply||previewGesture?undefined:role.rolePortrait} journeyPortrait={!reply&&!previewGesture&&role.journeyPortrait} supportPortrait={posePreview===2||(!reply&&!previewGesture&&role.supportPortrait)} gesture={previewGesture||(reply?(mood.id==="calm"?"quiet":expressionForPose(current.image)):(mood.id==="calm"&&!role.rolePortrait?"quiet":role.gesture))} gestureKey={(reply?current.title:role.scene)+":"+gestureReplay+":"+posePreview}/><div><small>{reply?"Давай попробуем":"Сейчас на сайте"}</small><strong>{current.title}</strong></div></div><p style={{fontSize:"1rem",lineHeight:1.55,color:"var(--ink)"}}>{current.text}</p><a className={s.inviteLink} href={current.href} onClick={()=>{setReply(null);setOpen(false)}}>{current.label} →</a><div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:10,alignItems:"center"}}><button type="button" className={s.guideChip} style={{minHeight:44}} onClick={()=>setPosePreview(n=>(n+1)%8)} aria-label="Сменить образ Даниила">Другой образ</button>{motionAllowed&&<button type="button" className={s.guideChip} style={{minHeight:44}} disabled={speaking} onClick={()=>setGestureReplay(n=>n+1)} aria-label="Повторить жест Даниила">Повторить жест</button>}<small aria-live="polite" style={{flexBasis:"100%"}}>{previewLabel}</small><details style={{flexBasis:"100%"}}><summary>Выбрать жест</summary><div role="group" aria-label="Жесты Даниила" style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:8}}>{["Образ раздела","Приветствие","Поддержка","Читаем вместе","Размышление","Радость","Открытие","Тишина"].map((label,i)=><button type="button" className={s.guideChip} key={label} aria-pressed={posePreview===i} disabled={speaking} onClick={()=>{setPosePreview(i);setGestureReplay(n=>n+1)}}>{label}</button>)}</div></details></div></div>
        <details className={s.settings}><summary>Даниил, чего хочется сейчас?</summary><div style={{display:"grid",gap:8,marginTop:8}}>{visitorIntents.map(intent=><button type="button" className={s.guideChip} key={intent.label} aria-pressed={reply?.title===intent.title} onClick={()=>{setReply({title:intent.title,text:intent.text,href:intent.href,label:intent.link,image:intent.image});setGestureReplay(n=>n+1)}}>{intent.label}</button>)}{reply&&visitorIntents.some(intent=>intent.title===reply.title)&&<div style={{display:"grid",gap:6,padding:10,borderRadius:12,background:"var(--card)"}}><strong>Как продолжим?</strong><button type="button" className={s.guideChip} onClick={()=>{setReply({title:"Я рядом в путешествии",text:"Выбирай следующее действие в своём темпе. Откроем короткий маршрут по сайту?",href:DAILY_URL,label:"Мой день с Даниилом",image:1});setGestureReplay(n=>n+1)}}>Предложи маленький шаг</button><button type="button" className={s.guideChip} onClick={()=>{setReply(null);setGestureReplay(n=>n+1)}}>Выбрать другое настроение</button></div>}<small>Выбор не сохраняется и не отправляется. Это готовые подсказки, а не ответы живого человека.</small></div></details>
        <details className={s.settings}><summary>Как Даниил может помочь здесь?</summary><p>{role.scene==="bible"?"Могу предложить прочитать контекст главы или открыть библейский маршрут.":role.scene==="games"?"Выбирай игру или небольшое приключение, а если устал — сделай паузу.":role.scene==="personal"?"Здесь можно вернуться к своему маршруту без спешки.":"Могу подсказать, с какого материала начать знакомство."}</p><div style={{display:"flex",flexWrap:"wrap",gap:6}}>{quickActions.map(action=><button type="button" key={action.href} className={s.guideChip} onClick={()=>{setReply({title:action.label,text:"Открой этот раздел в удобном темпе. Я помогу с навигацией, если понадобится.",href:action.href,label:action.label,image:2});setGestureReplay(n=>n+1)}}>{action.label}</button>)}</div></details><nav aria-label="Быстрые действия в разделе" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(126px,100%),1fr))",gap:8}}>{quickActions.map(action=><Link className={s.guideChip} key={action.href} href={action.href} onClick={()=>{setReply(null);setOpen(false)}} style={{minHeight:44,display:"flex",alignItems:"center",justifyContent:"center",textAlign:"center",textDecoration:"none",whiteSpace:"normal",overflowWrap:"anywhere"}}>{action.label} →</Link>)}</nav>
        
        <LivingRoute onNavigate={()=>setOpen(false)}/><details className={s.settings}><summary>Мой маршрут и оформление</summary><div style={{display:"grid",gap:7,marginTop:8}}><Link className={s.guideChip} href={DAILY_URL} onClick={()=>setOpen(false)}>Мой день и неделя →</Link><Link className={s.guideChip} href="/activities#daniil-play" onClick={()=>setOpen(false)}>Библейские приключения →</Link><Link className={s.guideChip} href="/#daniil-expressions" onClick={()=>setOpen(false)}>Лаборатория эмоций →</Link><button type="button" className={s.guideChip} onClick={()=>{setOpen(false);requestAnimationFrame(()=>window.dispatchEvent(new Event("ci-studio-open")))}}>Изменить атмосферу сайта →</button></div></details>
        <button type="button" className={s.dialogueLaunch} onClick={()=>setDialogue(true)}><span>Помоги мне выбрать</span><small>Несколько простых вопросов</small></button>
        
        {reply&&<button className={s.guideChip} onClick={()=>setReply(null)} type="button">Что в этом разделе?</button>}
        <form className={s.form} onSubmit={e=>{e.preventDefault();if(!question.trim())return;setReply(replyFor(question.trim()));setQuestion("")}}><label htmlFor="daniil-guide-query">Что ты хочешь найти?</label><div><input id="daniil-guide-query" value={question} onChange={e=>setQuestion(e.target.value)} maxLength={100} placeholder="Где найти проповедь?"/><button type="submit" className="btn btn--accent" aria-label="Найти ответ">→</button></div></form>
        <details className={s.settings}><summary>Другие возможности и занятия</summary><div style={{display:"grid",gap:10,marginTop:12}}>
        <GuideVoice text={current.title+". "+current.text} styleMood={companion.mood} onSpeakingChange={setSpeaking}/>
        {!reply&&<GuideRecording key={audioCategory} category={"Аудиогид: "+audioCategory}/>}
        <div className={s.chips}>{["С чего начать?","Найти книги","Попросить о молитве","Викторина","Слово дня","Telegram-блог","Игровая зона","Творческая мастерская"].map(t=><button type="button" className={s.guideChip} key={t} onClick={()=>setReply(replyFor(t))}>{t}</button>)}</div>
        
        <button type="button" className={s.reset} onClick={()=>setReply(suggestion())}>{reply?"✧ Ещё одна идея":"✧ Даниил, предложи занятие!"}</button>
        <AdventureCheckpoint compact onNavigate={()=>setOpen(false)}/>
        <a className={s.support} href={DAILY_URL} onClick={()=>setOpen(false)}>☀ Сегодня с Даниилом · настроить проводника →</a>
        <a className={s.support} href={ADVENTURE_URL} onClick={()=>setOpen(false)}>✧ Путешествия с Даниилом →</a>
        <a className={s.support} href={QUEST_URL} onClick={()=>setOpen(false)}>Мини-квесты с Даниилом →</a>
        <a className={s.support} href="/activities#daniil-play" onClick={()=>setOpen(false)}>Играть с Даниилом →</a>
        <a className={s.support} href="/activities?view=garden" onClick={()=>setOpen(false)}>Сад добра →</a>
        <a className={s.support} href="/#daniil-expressions" onClick={()=>setOpen(false)}>Живой Даниил · попробовать жесты →</a>
        <a className={s.support} href={TOUR_URL} onClick={()=>setOpen(false)}>↻ Начать знакомство с сайтом заново</a>
        <a className={s.support} href={SUPPORT_URL} onClick={()=>setOpen(false)}>🛟 Техподдержка · написать Даниилу →</a>
        </div></details>
        <small>Путеводитель по сайту, не живой чат. Вопрос обрабатывается в браузере; поисковый запрос передаётся при переходе в поиск.</small>
        
        {position&&<button type="button" className={s.reset} onClick={reset}>Вернуть значок на место</button>}
        <details className={s.settings}><summary>Настроить присутствие Даниила</summary>{showFloating&&<small>Значок можно перетащить; с клавиатуры — стрелки, Home возвращает его на место.</small>}<p>Как часто предлагать занятие?</p><div className={s.frequency}>{[["normal","Иногда"],["often","Чаще"],["off","Выключить"]].map(([value,label])=><button type="button" key={value} aria-pressed={invitePref===value} onClick={()=>changeInvites(value)}>{label}</button>)}</div><p aria-live="polite">{invitePref==="off"?"Автоматические приглашения выключены. Помощник остаётся доступен вручную.":invitePref==="often"?"До трёх автоматических предложений за сеанс, первое примерно через 18 секунд свободного просмотра.":"На больших экранах — одно предложение за сеанс. На телефоне — открывай Даниила самостоятельно или выбери «Чаще»."}</p><label className={s.preference}><input checked={floating} type="checkbox" onChange={toggleFloating}/> Плавающий значок (помощник также доступен из меню)</label><label className={s.preference}><input checked={auto} type="checkbox" onChange={toggleTips}/> Подсказки при первом посещении раздела на большом экране</label></details>
        </>}
      </div>
    </section>}
    {showFloating&&<button ref={trigger} className={s.launch} type="button" aria-expanded={open} aria-label={open?"Свернуть проводника":"Открыть проводника по сайту"} title="Даниил · перетащи значок" onPointerDown={startDrag} onPointerMove={onDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={keyMove} onClick={e=>{if(suppress.current&&e.detail!==0){suppress.current=false;return}setOpen(!open);setReply(null);setPeek(false)}}><img src={role.portrait} width="46" height="46" alt="" draggable={false}/></button>}
  </aside></>
}
