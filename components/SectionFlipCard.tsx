"use client"
import {useRef,useState,type ReactNode} from "react"
import s from "./SectionFlipCard.module.css"
export default function SectionFlipCard({title,text,href,tone,children}:{title:string;text:string;href:string;tone:number;children:ReactNode}){
 const [flipped,setFlipped]=useState(false)
 const front=useRef<HTMLButtonElement>(null),back=useRef<HTMLButtonElement>(null)
 function flip(value:boolean){setFlipped(value);requestAnimationFrame(()=>{(value?back:front).current?.focus({preventScroll:true})})}
 return <article className={s.card} data-tone={tone%3} data-flipped={flipped}>
   <div className={s.front} inert={flipped} aria-hidden={flipped}>
     <div className={s.art} aria-hidden="true">{children}</div>
     <button ref={front} type="button" className={s.flip} onClick={()=>flip(true)} aria-label={"Что внутри: "+title} aria-expanded={flipped}>
       <strong>{title}</strong><span className={s.hint}>Что внутри? <span aria-hidden="true">↻</span></span>
     </button>
     <a className={s.link} href={href} aria-label={"Перейти: "+title}>Открыть →</a>
   </div>
   <div className={s.back} inert={!flipped} aria-hidden={!flipped}>
     <button ref={back} type="button" className={s.backButton} onClick={()=>flip(false)} aria-label={"Вернуть карточку: "+title}>← Назад</button>
     <h3>{title}</h3><p>{text}</p>
     <a className={s.link} href={href} aria-label={"Перейти: "+title}>Открыть раздел →</a>
   </div>
 </article>
}
