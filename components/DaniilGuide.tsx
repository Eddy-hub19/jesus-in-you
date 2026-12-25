"use client"
import {useEffect,useRef,useState,type CSSProperties,type PointerEvent,type KeyboardEvent as ReactKeyboardEvent} from "react"
import {usePathname,useSearchParams} from "next/navigation"
import {guideFor,guideReply,sections,type GuideContext} from "@/lib/guide-context.mjs"
import s from "./DaniilGuide.module.css"
import GuideRecording from "./GuideRecording"
import {SUPPORT_URL,supportReply} from "./support-answers.mjs"

const PREF="christinyou-daniil-guide-v1"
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
  function onDrag(e:PointerEvent<HTMLButtonElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.start.x,dy=e.clientY-d.start.y;if(!d.moved&&Math.hypot(dx,dy)<7)return;if(!d.moved){d.moved=true;setDragging(true);suppress.current=true;setPeek(false);setOpen(false)}move({x:d.origin.x+dx,y:d.origin.y+dy})}
  function endDrag(e:PointerEvent<HTMLButtonElement>){const d=drag.current;if(!d||d.id!==e.pointerId)return;drag.current=null;setDragging(false);if(d.moved&&ratio.current){try{localStorage.setItem(POSITION,JSON.stringify(ratio.current))}catch{};suppress.current=true}else suppress.current=false}
  function keyMove(e:ReactKeyboardEvent<HTMLButtonElement>){const directions:Record<string,Point>={ArrowLeft:{x:-24,y:0},ArrowRight:{x:24,y:0},ArrowUp:{x:0,y:-24},ArrowDown:{x:0,y:24}};if(e.key==="Home"){e.preventDefault();reset();return}const delta=directions[e.key];if(!delta)return;e.preventDefault();const box=e.currentTarget.getBoundingClientRect();move({x:box.left+delta.x,y:box.top+delta.y},true);setPeek(false)}
  function replyFor(value:string){const result=supportReply(value);return result&&result.id!=="community"?result:guideReply(value,context)}
  useEffect(()=>{
    if(management)return
    let pref="tips";try{pref=localStorage.getItem(PREF)||"tips"}catch{}
    setAuto(pref==="tips");setReady(true);setContext(guideFor(path,location.hash.slice(1)));setReply(null)
    let visited=false;try{visited=sessionStorage.getItem(PREF+path)==="seen";sessionStorage.setItem(PREF+path,"seen")}catch{}
    setPeek(pref==="tips"&&!visited)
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
  return <aside className={s.root} style={movedStyle} data-moved={!!position} data-dragging={dragging} aria-label="Даниил — путеводитель" data-no-sound>
    {!open&&peek&&<button className={s.tip} style={panelStyle} type="button" onClick={()=>{setOpen(true);setPeek(false)}}><strong>{context.title}</strong><span>Показать подсказку Даниила →</span></button>}
    {open&&<section className={s.panel} style={panelStyle} aria-labelledby="daniil-guide-title">
      <header className={s.head}><img src={"/img/daniil-white-"+current.image+".webp"} alt="" width="72" height="72"/><div><h2 id="daniil-guide-title">Даниил</h2><small>Проводник по сайту</small></div><button className={s.close} type="button" aria-label="Свернуть помощника" onClick={()=>{setOpen(false);trigger.current?.focus()}}>×</button></header>
      <div className={s.content}>
        <div className={s.message} aria-live="polite"><small>{reply?"Подсказка":"Сейчас на сайте"}</small><strong>{current.title}</strong><p>{current.text}</p><a className="btn btn--dark" href={current.href} onClick={()=>{setReply(null);setOpen(false)}}>{current.label} →</a></div>
        {!reply&&<GuideRecording key={audioCategory} category={"Аудиогид: "+audioCategory}/>}
        {reply&&<button className="chip" onClick={()=>setReply(null)} type="button">Что в этом разделе?</button>}
        <div className={s.chips}>{["С чего начать?","Найти книги","Попросить о молитве"].map(t=><button type="button" className="chip" key={t} onClick={()=>setReply(replyFor(t))}>{t}</button>)}</div>
        <form className={s.form} onSubmit={e=>{e.preventDefault();if(!question.trim())return;setReply(replyFor(question.trim()));setQuestion("")}}><label htmlFor="daniil-guide-query">Спроси о возможностях сайта</label><div><input id="daniil-guide-query" value={question} onChange={e=>setQuestion(e.target.value)} maxLength={100} placeholder="Где найти проповедь?"/><button type="submit" className="btn btn--accent" aria-label="Найти ответ">→</button></div></form>
        <a className={s.support} href={SUPPORT_URL} onClick={()=>setOpen(false)}>🛟 Техподдержка · написать Даниилу →</a>
        <small>Автоматический путеводитель по инструкциям, не живой чат и не генеративный ИИ. Текст вопроса остаётся в браузере.</small>
        <small>Перетащи круглый значок пальцем или мышью. С клавиатуры — стрелками; Home возвращает значок на место.</small>
        {position&&<button type="button" className={s.reset} onClick={reset}>Вернуть значок на место</button>}
        <label className={s.preference}><input checked={auto} type="checkbox" onChange={toggleTips}/> Подсказки при первом посещении раздела</label>
      </div>
    </section>}
    <button ref={trigger} className={s.launch} type="button" aria-expanded={open} aria-label={open?"Свернуть проводника":"Открыть проводника по сайту"} title="Даниил · перетащи значок" onPointerDown={startDrag} onPointerMove={onDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={keyMove} onClick={e=>{if(suppress.current&&e.detail!==0){suppress.current=false;return}setOpen(!open);setReply(null);setPeek(false)}}><img src="/img/daniil-white-1.webp" width="46" height="46" alt="" draggable={false}/></button>
  </aside>
}
