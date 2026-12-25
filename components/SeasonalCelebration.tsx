"use client"
import {useEffect,useState} from "react"
import {holidayFor,type Holiday} from "./holiday-calendar.mjs"
import s from "./SeasonalCelebration.module.css"

export const HOLIDAY_PREF="christinyou-holiday-decoration-v1"
const celebrations:Record<Holiday,{title:string;description:string;reference:string;mark:string;prayer:string;accent:string;second:string}>={
 christmas:{title:"С Рождеством Христовым!",description:"Бог приблизился к нам. Пусть радость о рождении Иисуса наполнит твой дом и сердце.",reference:"Луки 2:10–14",mark:"✦",prayer:"Господь Иисус, благодарю Тебя за то, что Ты пришёл в этот мир. Пусть Твоя любовь наполняет мой дом и помогает мне любить ближних. Аминь.",accent:"#bf8b48",second:"#467960"},
 newyear:{title:"С Новым годом!",description:"Начнём новый год с благодарностью Богу и надеждой на Него.",reference:"Псалом 89:12",mark:"✧",prayer:"Господь, благодарю Тебя за прожитый год. Научи меня в новом году доверять Тебе, мудро использовать время и любить людей. Аминь.",accent:"#c49b58",second:"#627ba3"},
 epiphany:{title:"Богоявление",description:"Вспомним явление Христа и свет Евангелия для всех народов.",reference:"Матфея 2:1–12; 3:13–17",mark:"✦",prayer:"Господь, открывай моё сердце Твоему свету и направляй меня на путь верности Тебе. Аминь.",accent:"#7fa9ce",second:"#bca16b"},
 palm:{title:"Вход Господень в Иерусалим",description:"Встречаем Христа с благодарностью и смирением.",reference:"Матфея 21:1–11",mark:"✧",prayer:"Иисус, помоги мне встречать Тебя не только словами, но и сердцем, открытым Твоей воле. Аминь.",accent:"#789b78",second:"#b8a06a"},
 goodfriday:{title:"Воспоминание страданий Христа",description:"Сегодня — время тихого размышления о кресте и любви Спасителя.",reference:"Иоанна 19:16–30",mark:"†",prayer:"Иисус, благодарю Тебя за Твою жертвенную любовь. Научи меня прощать и жить в благодарности Тебе. Аминь.",accent:"#9c7d91",second:"#796a68"},
 easter:{title:"Христос воскрес!",description:"Воистину воскрес! Пусть надежда воскресения обновляет твоё сердце.",reference:"Луки 24:1–12",mark:"✦",prayer:"Воскресший Господь Иисус, благодарю Тебя за надежду и жизнь в Тебе. Помоги мне жить в этой радости и делиться ею. Аминь.",accent:"#bf9a4f",second:"#78a48c"},
 ascension:{title:"Вознесение Господне",description:"Вспоминаем вознесение Иисуса и Его обещание ученикам.",reference:"Деяния 1:6–11",mark:"✧",prayer:"Господь Иисус, помоги мне оставаться верным Тебе и свидетельствовать о Твоей любви. Аминь.",accent:"#88aaca",second:"#b6a1cb"},
 pentecost:{title:"День Пятидесятницы",description:"Благодарим Бога за дар Святого Духа и жизнь Церкви.",reference:"Деяния 2:1–11",mark:"✦",prayer:"Святой Дух, укрепляй меня в любви, мудрости и верности Христу. Помоги нам служить друг другу. Аминь.",accent:"#cf9660",second:"#a76d88"}
}
export default function SeasonalCelebration({enabled,management,home}:{enabled:boolean;management:boolean;home:boolean}){
 const [holiday,setHoliday]=useState<Holiday|null>(null)
 const [prayer,setPrayer]=useState(false)
 useEffect(()=>{
   const update=()=>setHoliday(holidayFor(new Date()))
   update();const timer=window.setInterval(update,60000)
   document.addEventListener("visibilitychange",update)
   return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",update)}
 },[])
 useEffect(()=>{
   const root=document.documentElement
   if(enabled&&!management&&holiday){
     root.dataset.ciHoliday=holiday
     root.style.setProperty("--ci-holiday-accent",celebrations[holiday].accent)
     root.style.setProperty("--ci-holiday-second",celebrations[holiday].second)
   }else{
     delete root.dataset.ciHoliday
     root.style.removeProperty("--ci-holiday-accent");root.style.removeProperty("--ci-holiday-second")
   }
   setPrayer(false)
   return()=>{delete root.dataset.ciHoliday;root.style.removeProperty("--ci-holiday-accent");root.style.removeProperty("--ci-holiday-second")}
 },[holiday,enabled,management])
 if(!enabled||management||!holiday)return null
 const item=celebrations[holiday]
 return <section className={s.wrap} data-home={home} aria-label="Праздничное приветствие">
   <div className={s.card}>
     <span className={s.spark} aria-hidden="true">{item.mark}</span>
     {home&&<img className={s.mentor} src="/img/daniil-white-1.webp" width="72" height="72" alt=""/>}
     <div className={s.copy}>
       <strong>{item.title}</strong>
       {home&&<p>{item.description}</p>}
       <span className={s.reference}>{item.reference}</span>
       <div className={s.actions}><button type="button" aria-expanded={prayer} onClick={()=>setPrayer(v=>!v)}>{prayer?"Закрыть молитву":"Помолимся вместе"} {prayer?"↑":"↓"}</button><a href="/word">Слово дня →</a></div>
       {prayer&&<p className={s.prayer}>{item.prayer}</p>}
     </div>
   </div>
 </section>
}
