"use client"
import {useEffect,useRef,useState,type CSSProperties,type PointerEvent,type KeyboardEvent as ReactKeyboardEvent} from "react"
import {usePathname,useSearchParams} from "next/navigation"
import {guideFor as baseGuideFor,guideReply,sections,type GuideContext} from "@/lib/guide-context.mjs"
function guideFor(path:string,section?:string):GuideContext {
  if(path==="/academy")return {title:"Школа единения со Христом",text:"Выбери школу и учись в своём темпе. Здесь есть учебные программы, Библия, тесты и достижения.",label:"Учебные программы",href:"/academy?section=programs",image:2}
  if(path==="/bible")return {title:"Читаем Слово вместе!",text:"Выбирай книгу и главу, сравнивай переводы, отмечай прочитанное. Регистрация не нужна; избранное аккаунта доступно после входа.",label:"Планы чтения",href:"/reading-plans",image:2}
  return baseGuideFor(path,section)
}

import s from "./DaniilGuide.module.css"
import dynamic from "next/dynamic"
import {spaceFor} from "./ecosystem.mjs"
const GuideRecording=dynamic(()=>import("./GuideRecording"),{ssr:false})
import {SUPPORT_URL,supportReply} from "./support-answers.mjs"
import {advanceReplay, readReplay, stopReplay, REPLAY_TOPICS, TOUR_EVENT, TOUR_URL, INVITE_COUNT} from "./site-tour-replay.mjs"

const PREF="christinyou-daniil-guide-v1"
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
function nextInvite(path:string){const area=spaceFor(path);const indices=area==="bible"?[0,1,4]:area==="school"?[0,1,2]:area==="community"?[1,2,5]:[0,1,2,3,4,5];const choices=indices.map(i=>invites[i]).filter(i=>i.href!==path);return choices[Math.floor(Math.random()*choices.length)]??invites[0]}
function invitationPref(){try{return localStorage.getItem(INVITE_KEY)||"normal"}catch{return "off"}}
function invitationCount(){try{return Number(sessionStorage.getItem(INVITE_COUNT)||0)}catch{return 99}}

const POSITION="christinyou-guide-position-v1", SIZE=54, EDGE=12
type Point={x:number;y:number}
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v))
function bounds(){return {x:Math.max(1,window.innerWidth-SIZE-2*EDGE),y:Math.max(1,window.innerHeight-SIZE-EDGE-(window.innerWidth<640?88:EDGE))}}
function fromRatio(p:Point){const b=bounds();return {x:Math.round(EDGE+clamp(p.x,0,1)*b.x),y:Math.round(EDGE+clamp(p.y,0,1)*b.y)}}
function toRatio(p:Point){const b=bounds();return {x:clamp((p.x-EDGE)/b.x,0,1),y:clamp((p.y-EDGE)/b.y,0,1)}}
function valid(p:unknown):p is Point{return !!p&&typeof p==="object"&&Number.isFinite((p as Point).x)&&Number.isFinite((p as Point).y)}
export default function DaniilGuide(){
  const path=usePathname(),params=useSearchParams()
  const management=path.startsWith("/admin")||path.startsWith("/api")||(path==="/media"&&params.get("manage")==="1")
  const [context,setContext]=useState<GuideContext>(()=>guideFor(path))
  const [reply,setReply]=useState<GuideContext|null>(null),[question,setQuestion]=useState("")
  const [open,setOpen]=useState(false),[auto,setAuto]=useState(true),[ready,setReady]=useState(false),[peek,setPeek]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const [invitation,setInvitation]=useState<GuideContext|null>(null),[invitePref,setInvitePref]=useState("normal")
  const [replayRevision,setReplayRevision]=useState(0),[replayInvitation,setReplayInvitation]=useState(false)
  const openRef=useRef(false),lastInteraction=useRef(0)
  useEffect(()=>{openRef.current=open;if(open)setInvitation(null)},[open])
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
    if(management||!ready||(!replay&&invitePref==="off")||!["/","/about","/blog","/guide","/books","/topics","/my-testimonies","/media","/word","/questions","/discipleship","/favorite-verses","/academy"].includes(path))return
    const limit=invitePref==="often"?3:1
    let timeout:number|undefined
    const onInteraction=()=>{lastInteraction.current=Date.now()}
    const offer=()=>{
      replay=readReplay(sessionStorage)
      if(!replay&&(invitePref==="off"||invitationCount()>=limit))return
      if(replay&&replay.dueAt>Date.now()){timeout=window.setTimeout(offer,replay.dueAt-Date.now());return}
      if(document.hidden||openRef.current||document.querySelector("dialog[open],.qz-peek,.burger__panel:not([hidden]),input:focus,textarea:focus,[contenteditable=true]:focus")||Array.from(document.querySelectorAll<HTMLMediaElement>("audio,video")).some(m=>!m.paused&&!m.ended)||Date.now()-lastInteraction.current<2500){timeout=window.setTimeout(offer,replay?5000:12000);return}
      if(replay){
        setPeek(false);setReplayInvitation(true);setInvitation(replayInvites[REPLAY_TOPICS[replay.index]])
        const next=advanceReplay(sessionStorage)
        if(next)timeout=window.setTimeout(offer,Math.max(0,next.dueAt-Date.now()))
        return
      }
      try{sessionStorage.setItem(INVITE_COUNT,String(invitationCount()+1))}catch{return}
      setPeek(false);setReplayInvitation(false);setInvitation(nextInvite(path))
      if(invitationCount()<limit)timeout=window.setTimeout(offer,180000)
    }
    timeout=window.setTimeout(offer,replay?Math.max(0,replay.dueAt-Date.now()):invitePref==="often"?18000:45000)
    addEventListener("pointerdown",onInteraction,{passive:true});addEventListener("keydown",onInteraction);addEventListener("scroll",onInteraction,{passive:true})
    return()=>{if(timeout!==undefined)clearTimeout(timeout);removeEventListener("pointerdown",onInteraction);removeEventListener("keydown",onInteraction);removeEventListener("scroll",onInteraction)}
  },[path,management,invitePref,ready,replayRevision])
  useEffect(()=>{if(!invitation)return;const t=window.setTimeout(()=>setInvitation(null),replayInvitation?20000:14000);return()=>clearTimeout(t)},[invitation,replayInvitation])
  function finishTourInvites(){stopReplay(sessionStorage);setInvitation(null);window.dispatchEvent(new Event(TOUR_EVENT))}
  function stopInvites(){try{localStorage.setItem(INVITE_KEY,"off")}catch{}finishTourInvites();setInvitePref("off");window.dispatchEvent(new Event("ci-guide-invites"))}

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
  function replyFor(value:string){const result=supportReply(value);return result&&result.id!=="community"?result:guideReply(value,context)}
  useEffect(()=>{
    if(management)return
    let pref="tips";try{pref=localStorage.getItem(PREF)||"tips"}catch{}
    setAuto(pref==="tips");setReady(true);setContext(guideFor(path,location.hash.slice(1)));setReply(null)
    let visited=false;try{visited=sessionStorage.getItem(PREF+path)==="seen";sessionStorage.setItem(PREF+path,"seen")}catch{}
    setPeek(pref==="tips"&&!visited&&!path.startsWith("/account")&&path!=="/journal"&&path!=="/bible")
    const watched=Object.keys(sections).filter(k=>k.startsWith(path+"#")).map(k=>document.getElementById(k.split("#")[1])).filter((el):el is HTMLElement=>!!el)
    let timer:number|undefined
    const update=()=>{
      const mid=window.innerHeight*.37
      const active=watched.filter(el=>{const r=el.getBoundingClientRect();return r.top<=mid&&r.bottom>mid}).sort((a,b)=>a.getBoundingClientRect().height-b.getBoundingClientRect().height)[0]
      setContext(guideFor(path,active?.id||location.hash.slice(1)))
    }
    const onScroll=()=>{if(timer!==undefined)return;timer=window.setTimeout(()=>{timer=undefined;update()},180)}
    update();addEventListener("scroll",onScroll,{passive:true});addEventListener("hashchange",update)
    const hideTip=window.setTimeout(()=>setPeek(false),10000)
    return()=>{removeEventListener("scroll",onScroll);removeEventListener("hashchange",update);if(timer!==undefined)clearTimeout(timer);clearTimeout(hideTip)}
  },[path,management])
  useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus()}};addEventListener("keydown",close);return()=>removeEventListener("keydown",close)},[open])
  if(!ready||management)return null
  const current=reply||context
  const movedStyle:CSSProperties|undefined=position?{left:position.x,top:position.y,right:"auto",bottom:"auto"}:undefined
  const panelStyle:CSSProperties|undefined=position?(()=>{const w=Math.min(360,viewport.w-24),left=clamp(position.x+SIZE-w,EDGE,viewport.w-w-EDGE),above=position.y>viewport.h*.49;return above?{left,bottom:viewport.h-position.y+8,top:"auto",maxHeight:Math.max(80,position.y-EDGE-8)}:{left,top:position.y+SIZE+8,bottom:"auto",maxHeight:Math.max(80,viewport.h-position.y-SIZE-EDGE-8)}})():undefined
  const audioCategory=path.startsWith("/account")||path==="/journal"?"Мой аккаунт":path.startsWith("/read/story")||path==="/my-testimonies"?"Истории":path.startsWith("/ministry")||path==="/invite"?"Служение":path==="/questions"||path==="/community-testimonies"||path==="/contact"?"Сообщество":path==="/"||path==="/about"||path==="/guide"?"Знакомство":"Библиотека"
  function toggleTips(){const next=!auto;setAuto(next);setPeek(false);try{localStorage.setItem(PREF,next?"tips":"manual")}catch{}}
  return <><style>{`
.ci-daniil-invitation{position:fixed;left:12px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:78;width:min(344px,calc(100vw - 24px));display:grid;grid-template-columns:86px minmax(0,1fr);align-items:end;gap:8px;padding:12px;border:1px solid var(--line);border-radius:24px;background:var(--card);color:var(--ink);box-shadow:0 12px 45px #18233036;animation:ci-daniil-slide .48s cubic-bezier(.2,.8,.2,1) both}.ci-daniil-invitation>img{width:86px;height:110px;object-fit:contain;transform-origin:bottom center;animation:ci-daniil-wave .8s ease-in-out 2}.ci-invite-copy{min-width:0;display:grid;gap:5px}.ci-invite-copy strong{font-size:1rem;line-height:1.3}.ci-invite-copy p{font-size:.82rem;margin:0;color:var(--muted-strong);line-height:1.4}.ci-invite-copy>a{display:block;color:var(--ink);background:var(--peach);border:1px solid var(--line);padding:8px 10px;border-radius:12px;font-size:.81rem;font-weight:700;overflow-wrap:anywhere}.ci-invite-actions{display:flex;flex-wrap:wrap;gap:5px}.ci-invite-actions button{background:transparent;color:var(--muted-strong);border:0;text-decoration:underline;padding:4px 2px;font-size:.71rem}.ci-invite-close{position:absolute;top:3px;left:5px;display:grid;place-items:center;min-width:32px;height:32px;border:1px solid var(--line);border-radius:50%;background:var(--card);color:var(--ink);font-size:1.2rem}@keyframes ci-daniil-slide{from{transform:translateX(-110%);opacity:0}to{transform:none;opacity:1}}@keyframes ci-daniil-wave{0%,100%{rotate:0deg}50%{rotate:5deg}}html[data-motion=off] .ci-daniil-invitation,html[data-motion=off] .ci-daniil-invitation>img{animation:none!important}@media(prefers-reduced-motion:reduce){.ci-daniil-invitation,.ci-daniil-invitation>img{animation:none!important}}body:has(dialog[open]) .ci-daniil-invitation,body:has(.qz-peek) .ci-daniil-invitation,body:has(.burger__panel:not([hidden])) .ci-daniil-invitation{display:none}@media(max-width:639px){.ci-daniil-invitation{width:min(310px,calc(100vw - 86px));grid-template-columns:57px minmax(0,1fr);bottom:calc(86px + env(safe-area-inset-bottom))}.ci-daniil-invitation>img{width:57px;height:83px}}
`}</style>{invitation&&!open&&!dragging&&<aside className="ci-daniil-invitation" aria-label="Приглашение Даниила" data-no-sound><button className="ci-invite-close" type="button" aria-label="Закрыть приглашение" onClick={()=>setInvitation(null)}>×</button><img src={"/academy/mentor-"+(invitation.image===3?5:invitation.image)+".webp"} alt="" width="86" height="110"/><div className="ci-invite-copy"><strong>{invitation.title}</strong><p>{invitation.text}</p><a href={invitation.href} onClick={()=>setInvitation(null)}>{invitation.label} →</a><div className="ci-invite-actions"><button type="button" onClick={()=>setInvitation(null)}>Не сейчас</button><button type="button" onClick={replayInvitation?finishTourInvites:stopInvites}>{replayInvitation?"Закончить подсказки экскурсии":"Не показывать приглашения"}</button></div></div></aside>}<aside className={s.root} style={movedStyle} data-moved={!!position} data-dragging={dragging} aria-label="Даниил — путеводитель" data-no-sound>
    {!open&&peek&&<button className={s.tip} style={panelStyle} type="button" onClick={()=>{setOpen(true);setPeek(false)}}><strong>{context.title}</strong><span>Показать подсказку Даниила →</span></button>}
    {open&&<section className={s.panel} style={panelStyle} aria-labelledby="daniil-guide-title">
      <header className={s.head}><img src={"/academy/mentor-"+(current.image===3?5:current.image)+".webp"} alt="" width="72" height="72"/><div><h2 id="daniil-guide-title">Даниил</h2><small>Твой проводник · 4 пространства</small></div><button className={s.close} type="button" aria-label="Свернуть помощника" onClick={()=>{setOpen(false);trigger.current?.focus()}}>×</button></header>
      <div className={s.content}>
        <div className={s.message} aria-live="polite"><small>{reply?"Подсказка":"Сейчас на сайте"}</small><strong>{current.title}</strong><p>{current.text}</p><a className="btn btn--dark" href={current.href} onClick={()=>{setReply(null);setOpen(false)}}>{current.label} →</a></div>
        {!reply&&<GuideRecording key={audioCategory} category={"Аудиогид: "+audioCategory}/>}
        {reply&&<button className="chip" onClick={()=>setReply(null)} type="button">Что в этом разделе?</button>}
        <div className={s.chips}>{["С чего начать?","Найти книги","Попросить о молитве"].map(t=><button type="button" className="chip" key={t} onClick={()=>setReply(replyFor(t))}>{t}</button>)}</div>
        <form className={s.form} onSubmit={e=>{e.preventDefault();if(!question.trim())return;setReply(replyFor(question.trim()));setQuestion("")}}><label htmlFor="daniil-guide-query">Спроси о возможностях сайта</label><div><input id="daniil-guide-query" value={question} onChange={e=>setQuestion(e.target.value)} maxLength={100} placeholder="Где найти проповедь?"/><button type="submit" className="btn btn--accent" aria-label="Найти ответ">→</button></div></form>
        <button type="button" className={s.reset} onClick={()=>setReply(nextInvite(path))}>✧ Даниил, предложи занятие!</button>
        <a className={s.support} href={TOUR_URL} onClick={()=>setOpen(false)}>↻ Начать знакомство с сайтом заново</a>
        <a className={s.support} href={SUPPORT_URL} onClick={()=>setOpen(false)}>🛟 Техподдержка · написать Даниилу →</a>
        <small>Автоматический путеводитель по инструкциям, не живой чат и не генеративный ИИ. Текст вопроса остаётся в браузере.</small>
        <small>Перетащи круглый значок пальцем или мышью. С клавиатуры — стрелками; Home возвращает значок на место.</small>
        {position&&<button type="button" className={s.reset} onClick={reset}>Вернуть значок на место</button>}
        <label className={s.preference}><input checked={auto} type="checkbox" onChange={toggleTips}/> Подсказки при первом посещении раздела</label>
      </div>
    </section>}
    <button ref={trigger} className={s.launch} type="button" aria-expanded={open} aria-label={open?"Свернуть проводника":"Открыть проводника по сайту"} title="Даниил · перетащи значок" onPointerDown={startDrag} onPointerMove={onDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={keyMove} onClick={e=>{if(suppress.current&&e.detail!==0){suppress.current=false;return}setOpen(!open);setReply(null);setPeek(false)}}><img src="/img/daniil-white-1.webp" width="46" height="46" alt="" draggable={false}/></button>
  </aside></>
}
