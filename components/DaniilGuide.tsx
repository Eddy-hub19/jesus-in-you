"use client"
import {useEffect,useRef,useState} from "react"
import {usePathname,useSearchParams} from "next/navigation"
import {guideFor,guideReply,sections,type GuideContext} from "@/lib/guide-context.mjs"
import s from "./DaniilGuide.module.css"
import GuideRecording from "./GuideRecording"

const PREF="christinyou-daniil-guide-v1"
export default function DaniilGuide(){
  const path=usePathname(),params=useSearchParams()
  const management=path.startsWith("/admin")||path.startsWith("/api")||(path==="/media"&&params.get("manage")==="1")
  const [context,setContext]=useState<GuideContext>(()=>guideFor(path))
  const [reply,setReply]=useState<GuideContext|null>(null),[question,setQuestion]=useState("")
  const [open,setOpen]=useState(false),[auto,setAuto]=useState(true),[ready,setReady]=useState(false),[peek,setPeek]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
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
  const audioCategory=path.startsWith("/account")||path==="/journal"?"Мой аккаунт":path.startsWith("/read/story")||path==="/my-testimonies"?"Истории":path.startsWith("/ministry")||path==="/invite"?"Служение":path==="/questions"||path==="/community-testimonies"||path==="/contact"?"Сообщество":path==="/"||path==="/about"||path==="/guide"?"Знакомство":"Библиотека"
  function toggleTips(){const next=!auto;setAuto(next);setPeek(false);try{localStorage.setItem(PREF,next?"tips":"manual")}catch{}}
  return <aside className={s.root} aria-label="Даниил — путеводитель" data-no-sound>
    {!open&&peek&&<button className={s.tip} type="button" onClick={()=>{setOpen(true);setPeek(false)}}><strong>{context.title}</strong><span>Показать подсказку Даниила →</span></button>}
    {open&&<section className={s.panel} aria-labelledby="daniil-guide-title">
      <header className={s.head}><img src={"/img/daniil-white-"+current.image+".webp"} alt="" width="72" height="72"/><div><h2 id="daniil-guide-title">Даниил</h2><small>Проводник по сайту</small></div><button className={s.close} type="button" aria-label="Свернуть помощника" onClick={()=>{setOpen(false);trigger.current?.focus()}}>×</button></header>
      <div className={s.content}>
        <div className={s.message} aria-live="polite"><small>{reply?"Подсказка":"Сейчас на сайте"}</small><strong>{current.title}</strong><p>{current.text}</p><a className="btn btn--dark" href={current.href} onClick={()=>{setReply(null);setOpen(false)}}>{current.label} →</a></div>
        {!reply&&<GuideRecording key={audioCategory} category={"Аудиогид: "+audioCategory}/>}
        {reply&&<button className="chip" onClick={()=>setReply(null)} type="button">Что в этом разделе?</button>}
        <div className={s.chips}>{["С чего начать?","Найти книги","Попросить о молитве"].map(t=><button type="button" className="chip" key={t} onClick={()=>setReply(guideReply(t,context))}>{t}</button>)}</div>
        <form className={s.form} onSubmit={e=>{e.preventDefault();if(!question.trim())return;setReply(guideReply(question.trim(),context));setQuestion("")}}><label htmlFor="daniil-guide-query">Спроси о возможностях сайта</label><div><input id="daniil-guide-query" value={question} onChange={e=>setQuestion(e.target.value)} maxLength={100} placeholder="Где найти проповедь?"/><button type="submit" className="btn btn--accent" aria-label="Найти ответ">→</button></div></form>
        <small>Локальный путеводитель, не живой чат и не генеративный ИИ. Текст не отправляется за пределы браузера.</small>
        <label className={s.preference}><input checked={auto} type="checkbox" onChange={toggleTips}/> Подсказки при первом посещении раздела</label>
      </div>
    </section>}
    <button ref={trigger} className={s.launch} type="button" aria-expanded={open} aria-label={open?"Свернуть проводника":"Открыть проводника по сайту"} onClick={()=>{setOpen(!open);setReply(null);setPeek(false)}}><img src="/img/daniil-white-1.webp" width="46" height="46" alt=""/><span>{open?"Свернуть":"Даниил · подсказки"}</span></button>
  </aside>
}
