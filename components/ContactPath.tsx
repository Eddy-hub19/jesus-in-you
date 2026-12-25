"use client"

import { useState } from "react"
import AskForm from "./AskForm"
import SectionIcon from "./SectionIcon"
import s from "./ContactPath.module.css"
import SupportCenter from "./SupportCenter"
import {SUPPORT_EMAIL} from "./support-answers.mjs"

const paths=[
  {id:"prayer",title:"Попросить о молитве",icon:"contact" as const,description:"Расскажите столько, сколько вам комфортно."},
  {id:"invite",title:"Пригласить на служение",icon:"ministry" as const,description:"Подготовьте детали встречи для Даниила."},
  {id:"question",title:"Задать вопрос",icon:"blog" as const,description:"Можно отправить вопрос без имени."},
] as const
type Path=typeof paths[number]["id"]
export default function ContactPath() {
  const [path,setPath]=useState<Path>("prayer"),[step,setStep]=useState(0)
  const [note,setNote]=useState(""),[city,setCity]=useState(""),[format,setFormat]=useState(""),[date,setDate]=useState("")
  const [status,setStatus]=useState("")
  const current=paths.find(p=>p.id===path)!
  const message=path==="prayer" ? ["Здравствуйте, Даниил! Хочу попросить о молитве.",note.trim()].filter(Boolean).join("\n\n")
    : ["Здравствуйте, Даниил! Хочу обсудить приглашение на служение.",city&&"Город и община: "+city,format&&"Формат: "+format,date&&"Предполагаемая дата: "+date,note.trim()].filter(Boolean).join("\n")
  async function copy() {
    try{await navigator.clipboard.writeText(message);setStatus("Сообщение скопировано.")}catch{setStatus("Выделите текст сообщения и скопируйте вручную.")}
  }
  function select(next:Path){if(next!==path){setNote("");setCity("");setFormat("");setDate("")}setPath(next);setStep(0);setStatus("")}
  return <><p style={{overflowWrap:"anywhere"}}><strong>Электронная почта: </strong><a className="textlink" href={"mailto:"+SUPPORT_EMAIL}>{SUPPORT_EMAIL}</a> · <a className="textlink" href="#tech-support">Техподдержка →</a></p><section className={s.root} aria-label="Маршрут связи">
    <div className={s.steps} aria-label="Этапы"><span data-active={step===0}>01 · Выбор</span><span data-active={step===1}>02 · Детали</span><span data-active={step===2}>03 · Отправка</span></div>
    {step===0 && <div className={s.choices}>{paths.map(p=><button type="button" key={p.id} onClick={()=>{select(p.id);setStep(1)}}>
      <span className={s.icon}><SectionIcon kind={p.icon}/></span><strong>{p.title}</strong><small>{p.description}</small><span aria-hidden="true">→</span>
    </button>)}</div>}
    {step===1 && <div className={s.panel}><h2>{current.title}</h2>
      {path==="question" ? <><p>Вопрос отправляется на сайт для проверки. Имя можно оставить пустым.</p><AskForm/></> :
        <form onSubmit={e=>{e.preventDefault();setStep(2);setStatus("")}}>
          {path==="invite"&&<>
            <label>Город и община <input value={city} onChange={e=>setCity(e.target.value)} maxLength={150}/></label>
            <label>Формат встречи <input value={format} onChange={e=>setFormat(e.target.value)} maxLength={120} placeholder="Например, молодёжная встреча"/></label>
            <label>Предполагаемая дата <input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
          </>}
          <label>{path==="prayer"?"Молитвенная просьба":"Дополнительные детали"} <small>необязательно</small>
            <textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={1000} rows={4}/></label>
          <p>Не указывайте лишние личные данные. Черновик остаётся на этой странице до отправки.</p>
          <button type="submit" className="btn btn--dark">Проверить сообщение →</button>
        </form>}
      <button className="chip" type="button" onClick={()=>setStep(0)}>← К выбору</button>
    </div>}
    {step===2&&<div className={s.panel}><h2>Проверьте сообщение</h2>
      <textarea aria-label="Черновик сообщения" value={message} readOnly rows={7}/>
      <p>При открытии Telegram текст будет передан в ссылке. Отправить его можно в самом Telegram.</p>
      <div className="chips"><a className="btn btn--dark" href={"https://t.me/daniilbielikov?text="+encodeURIComponent(message)} target="_blank" rel="noopener noreferrer">Открыть Telegram ↗</a>
        <button className="chip" type="button" onClick={()=>void copy()}>Копировать</button>
        <button className="chip" type="button" onClick={()=>setStep(1)}>← Изменить</button></div><p role="status">{status}</p>
    </div>}
  </section><SupportCenter/></>
}
