"use client"
import { useId, useRef, useState, type KeyboardEvent } from "react"
import s from "./VisualGuide.module.css"

const cards = [
  {href:"/topics", title:"Карта тем", label:"01 · Исследовать", text:"Находите связанные статьи, книги и проповеди.", art:"map"},
  {href:"/sermons", title:"Серии проповедей", label:"02 · Слушать", text:"Смотрите записи и переходите к следующей части серии.", art:"sermon"},
  {href:"/ministry-hub#timeline", title:"Путь служения", label:"03 · Узнать", text:"Откройте хронологию моего служения.", art:"path"},
  {href:"/#connect-ministry", title:"Связь и молитва", label:"04 · Связаться", text:"Попросите о молитве или обсудите приглашение на служение.", art:"contact"},
] as const

function Artwork({kind}:{kind:typeof cards[number]["art"]}) {
  if(kind==="map") return <svg viewBox="0 0 320 180" aria-hidden="true" className={s.art}>
    <g className={s.mapLines} fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M47 125 111 53 179 100 262 42M111 53l12 94 56-47 73 43M179 100l-10-66"/>
      <circle cx="47" cy="125" r="13"/><circle cx="111" cy="53" r="20"/><circle cx="179" cy="100" r="25"/>
      <circle cx="262" cy="42" r="12"/><circle cx="123" cy="147" r="10"/><circle cx="252" cy="143" r="15"/><circle cx="169" cy="34" r="8"/>
    </g>
    <circle cx="179" cy="100" r="16" className={s.core}/><circle cx="111" cy="53" r="12" className={s.core}/>
  </svg>
  if(kind==="sermon") return <svg viewBox="0 0 320 180" aria-hidden="true" className={s.art}>
    <g className={s.sound} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {Array.from({length:25},(_,i)=>{const h=12+58*Math.pow(Math.sin(i*.61+1),2);return <path key={i} d={`M${28+i*11} ${90-h/2}v${h}`} opacity={.45+(i%4)*.16}/>})}
    </g>
    <circle cx="160" cy="90" r="28" className={s.core}/><path d="m153 76 21 14-21 14z" fill="#604284"/>
  </svg>
  if(kind==="contact") return <svg viewBox="0 0 320 180" aria-hidden="true" className={s.art}>
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M92 48h136v75H139l-27 21v-21H92z"/><path d="M124 76h72M124 92h50"/>
      <circle cx="160" cy="90" r="67" strokeDasharray="3 7" opacity=".5"/>
    </g><circle cx="224" cy="48" r="13" className={s.core}/>
  </svg>
  return <svg viewBox="0 0 320 180" aria-hidden="true" className={s.art}>
    <g className={s.mapLines} fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M18 146C65 151 66 44 131 58s73 95 125 39 48-42 54-45"/>
      <path d="M18 155C70 161 73 54 131 67s74 98 133 36 42-38 46-39" opacity=".5"/>
      <path d="M18 137C59 139 58 34 131 49s74 92 116 40 56-48 63-48" opacity=".5"/>
    </g>
    {[ [44,135],[131,58],[215,119],[280,72] ].map(([x,y],i)=><g key={x} className={s.waypoint} style={{animationDelay:i*-.7+"s"}}><circle cx={x} cy={y} r="10" className={s.core}/><circle cx={x} cy={y} r="3" fill="currentColor"/></g>)}
  </svg>
}

export default function VisualGuide() {
  const [active,setActive]=useState(0),id=useId(),tabs=useRef<(HTMLButtonElement|null)[]>([])
  const current=cards[active]
  function key(e:KeyboardEvent<HTMLButtonElement>,i:number) {
    const next=e.key==="ArrowRight"?(i+1)%cards.length:e.key==="ArrowLeft"?(i+cards.length-1)%cards.length:
      e.key==="Home"?0:e.key==="End"?cards.length-1:null
    if(next!==null){e.preventDefault();setActive(next);tabs.current[next]?.focus()}
  }
  return <section className={s.section} aria-labelledby="visual-guide-title">
    <div className={s.heading}><div><p className={s.eyebrow}>Путеводитель по сайту</p><h2 id="visual-guide-title">Выберите свой путь<span>.</span></h2></div>
      <p>Выберите направление, чтобы узнать, куда перейти.</p></div>
    <div className={s.guideTabs} role="tablist" aria-label="Направления">
      {cards.map((c,i)=><button key={c.art} ref={el=>{tabs.current[i]=el}} type="button" role="tab"
        id={id+"-tab-"+i} aria-controls={id+"-panel"} aria-selected={active===i} tabIndex={active===i?0:-1}
        onClick={()=>setActive(i)} onKeyDown={e=>key(e,i)}><span>0{i+1}</span>{c.title}</button>)}
    </div>
    <div className={s.guidePanel} role="tabpanel" id={id+"-panel"} aria-labelledby={id+"-tab-"+active} tabIndex={0} data-art={current.art}>
      <div className={s.visual}><Artwork kind={current.art}/></div>
      <div className={s.copy}><span className={s.label}>{current.label}</span><h3>{current.title}</h3><p>{current.text}</p>
        <a className="btn btn--dark" href={current.href}>Открыть раздел →</a>
      </div>
    </div>
  </section>
}
