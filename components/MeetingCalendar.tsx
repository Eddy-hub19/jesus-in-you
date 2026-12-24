"use client"

import { useState } from "react"
import { monthGrid,shiftMonth } from "@/lib/calendar-grid.mjs"
import { CalendarButton, type MinistryEvent } from "./MinistryEventsTools"
import s from "./MeetingCalendar.module.css"

type Lang="ru"|"uk"|"it"|"en"
const locale={ru:"ru-RU",uk:"uk-UA",it:"it-IT",en:"en-GB"}
const copy={
  ru:["Календарь встреч","Предыдущий месяц","Следующий месяц","Сегодня","Выберите отмеченный день","На этот день встреч нет."],
  uk:["Календар зустрічей","Попередній місяць","Наступний місяць","Сьогодні","Виберіть позначений день","На цей день зустрічей немає."],
  it:["Calendario incontri","Mese precedente","Mese successivo","Oggi","Scegli un giorno segnato","Nessun incontro in questo giorno."],
  en:["Meeting calendar","Previous month","Next month","Today","Choose a marked day","No meetings on this day."],
}
function dateValue(value:string){return new Date(value+"T12:00:00Z")}
export default function MeetingCalendar({events,today,lang="ru"}:{events:MinistryEvent[];today:string;lang?:Lang}) {
  const [year,setYear]=useState(Number(today.slice(0,4))),[month,setMonth]=useState(Number(today.slice(5,7)))
  const [selected,setSelected]=useState(today)
  const t=copy[lang],publicEvents=events.filter(e=>!e.archived)
  const grid=monthGrid(year,month)
  const names=Array.from({length:7},(_,i)=>new Intl.DateTimeFormat(locale[lang],{weekday:"short",timeZone:"UTC"}).format(new Date(Date.UTC(2024,0,1+i))))
  const heading=new Intl.DateTimeFormat(locale[lang],{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(Date.UTC(year,month-1,1)))
  const dayEvents=publicEvents.filter(e=>e.date===selected).sort((a,b)=>a.time.localeCompare(b.time))
  function shift(delta:number) {
    const n=shiftMonth(year,month,delta)
    if(n.year<1900||n.year>9999)return
    setYear(n.year);setMonth(n.month);setSelected("")
  }
  function reset(){setYear(Number(today.slice(0,4)));setMonth(Number(today.slice(5,7)));setSelected(today)}
  return <section className={s.root} aria-label={t[0]}><h3>{t[0]}</h3>
    <div className={s.head}><button type="button" aria-label={t[1]} onClick={()=>shift(-1)}>←</button>
      <strong aria-live="polite">{heading}</strong><button type="button" aria-label={t[2]} onClick={()=>shift(1)}>→</button>
      <button type="button" onClick={reset}>{t[3]}</button></div>
    <div className={s.grid}>
      {names.map((n,i)=><span className={s.week} key={i}>{n}</span>)}
      {grid.map((day,i)=>{
        if(!day)return <span key={i} aria-hidden="true"/>
        const count=publicEvents.filter(e=>e.date===day).length
        const n=Number(day.slice(-2))
        return count ? <button type="button" key={day} aria-pressed={selected===day} aria-label={new Intl.DateTimeFormat(locale[lang],{dateStyle:"full",timeZone:"UTC"}).format(dateValue(day))+" · "+count}
          onClick={()=>setSelected(day)}>{n}<i aria-hidden="true"/></button> :
          <span key={day} className={selected===day?s.selected:s.day}>{n}</span>
      })}
    </div>
    <div aria-live="polite" className={s.details}>
      {selected&&dayEvents.length ? <><strong>{new Intl.DateTimeFormat(locale[lang],{dateStyle:"long",timeZone:"UTC"}).format(dateValue(selected))}</strong>
        <ul>{dayEvents.map(e=><li key={e.id}><b>{e.title}</b><span>{e.time} {e.place}</span><CalendarButton event={e} lang={lang}/></li>)}</ul></> :
        <p>{selected?t[5]:t[4]}</p>}
    </div>
  </section>
}
