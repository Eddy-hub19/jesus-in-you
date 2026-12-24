"use client"

import { useState } from "react"
import { eventCalendar, validCoordinates } from "@/lib/event-calendar.mjs"
import styles from "./MinistryEventsTools.module.css"

export type MinistryEvent = {id:string;title:string;date:string;time:string;place:string;description:string;url:string;archived:boolean;lat?:number;lon?:number}
type Lang = "ru"|"uk"|"it"|"en"
const labels = {
  ru: ["В календарь","Карта встреч","Показать карту","Открыть в OpenStreetMap","Выбрать место","Карта загружается с OpenStreetMap."],
  uk: ["До календаря","Карта зустрічей","Показати карту","Відкрити в OpenStreetMap","Вибрати місце","Карта завантажується з OpenStreetMap."],
  it: ["Aggiungi al calendario","Mappa degli incontri","Mostra mappa","Apri in OpenStreetMap","Scegli luogo","La mappa viene caricata da OpenStreetMap."],
  en: ["Add to calendar","Meeting map","Show map","Open in OpenStreetMap","Choose location","Map is loaded from OpenStreetMap."],
}
export function CalendarButton({event,lang="ru"}:{event:MinistryEvent;lang?:Lang}) {
  function download() {
    const data=eventCalendar(event)
    if(!data)return
    const url=URL.createObjectURL(new Blob([data],{type:"text/calendar;charset=utf-8"}))
    const a=document.createElement("a");a.href=url;a.download="ministry-meeting.ics";a.click()
    setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
  return <button type="button" className="chip" onClick={download}>{labels[lang][0]} ↓</button>
}
export function MinistryEventMap({events,lang="ru"}:{events:MinistryEvent[];lang?:Lang}) {
  const places=events.filter(e=>!e.archived && validCoordinates(e.lat,e.lon))
  const [id,setId]=useState(""),[loaded,setLoaded]=useState(false)
  const current=places.find(e=>e.id===id) || places[0]
  if(!current)return null
  const lat=current.lat!,lon=current.lon!,t=labels[lang]
  const bbox=[Math.max(-180,lon-.025),Math.max(-90,lat-.015),Math.min(180,lon+.025),Math.min(90,lat+.015)].join(",")
  const link="https://www.openstreetmap.org/?mlat="+lat+"&mlon="+lon+"#map=15/"+lat+"/"+lon
  return <section className={styles.map}><h2>{t[1]}</h2>
    <div className={styles.choices} aria-label={t[4]}>{places.map(e=><button type="button" key={e.id} aria-pressed={e.id===current.id} onClick={()=>setId(e.id)}>{e.title} · {e.place}</button>)}</div>
    <p>{current.place}</p>
    {!loaded && <><p><small>{t[5]}</small></p><button className="chip chip--sky" type="button" onClick={()=>setLoaded(true)}>{t[2]}</button></>}
    {loaded && <iframe title={t[1]+" · "+current.place} src={"https://www.openstreetmap.org/export/embed.html?bbox="+encodeURIComponent(bbox)+"&layer=mapnik&marker="+encodeURIComponent(lat+","+lon)} loading="lazy"/>}
    <p><a className="textlink" href={link} target="_blank" rel="noopener noreferrer">{t[3]} ↗</a></p>
  </section>
}
