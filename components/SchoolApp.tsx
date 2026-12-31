"use client"

import {useEffect,useState} from "react"
import {useSearchParams} from "next/navigation"
import type {Session} from "@supabase/supabase-js"
import {memberClient} from "@/lib/member-client"
import type {SchoolSummary} from "./school-paths.mjs"
import {schoolSection} from "./school-paths.mjs"
import LearningSpace from "./LearningSpace"
import BibleCenter from "./BibleCenter"
import DiscipleshipCourse from "./DiscipleshipCourse"
import s from "./SchoolApp.module.css"

const sections=[
 {id:"home",name:"Мой учебный путь",icon:"home"},
 {id:"programs",name:"Все программы",icon:"books"},
 {id:"intro",name:"Первые восемь уроков",icon:"start"},
 {id:"bible",name:"Библия",icon:"bible"},
 {id:"achievements",name:"Достижения",icon:"award"},
] as const
function Glyph({name}:{name:string}){
 const paths:Record<string,string>={home:"M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z",books:"M4 5h4v15H4zM10 5h4v15h-4zM16 6l4-1 4 14-4 1z",start:"M5 19c4-8 7-11 14-14m-9 0h9v9",bible:"M12 6C8 3 4 4 2 5v15c4-2 7-2 10 0 3-2 6-2 10 0V5c-2-1-6-2-10 1Zm0 0v14",award:"m12 3 2.6 5.5 6 .8-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.4 9.3l6-.8z"}
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]||paths.start}/></svg>
}
function countLabel(n:number,forms:[string,string,string]){const last=n%10,teen=n%100;return n+" "+(teen>=11&&teen<=14?forms[2]:last===1?forms[0]:last>=2&&last<=4?forms[1]:forms[2])}
function url(section:string){return section==="home"?"/academy":"/academy?section="+section}
export default function SchoolApp({summary}:{summary:SchoolSummary}){
 const params=useSearchParams()
 const section=schoolSection({section:params.get("section"),lesson:params.get("lesson"),course:params.get("course"),track:params.get("track")})
 const track=summary.paths.find(p=>p.id===params.get("track"))
 const [session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false),[authError,setAuthError]=useState(false)
 useEffect(()=>{
   let active=true
   try{
     const client=memberClient()
     const {data:{subscription}}=client.auth.onAuthStateChange((_event,next)=>{if(active){setSession(next);setReady(true)}})
     return()=>{active=false;subscription.unsubscribe()}
   }catch{setAuthError(true);setReady(true)}
   return()=>{active=false}
 },[])
 const programKey=[section,track?.id,params.get("course"),params.get("lesson"),session?.user.id??"guest"].join(":")
 return <div className={s.app}>
   <header className={s.top}>
     <div className={s.topInner}>
       <a className={s.brand} href="/academy"><img src="/img/logo-heart.png" width="46" height="46" alt=""/><span><strong>Христос в тебе</strong><small>Школа единения со Христом</small></span></a>
       <div className={s.topActions}><a href="/">← Сайт служения</a><a href="/account">{session?"Моё пространство":"Моё пространство · вход"}</a><a href="/bible">Библия</a></div>
     </div>
   </header>
   <div className={s.layout}>
     <aside className={s.sidebar}>
       <nav className={s.navigation} aria-label="Учебное меню">
         {sections.map(item=><a key={item.id} href={url(item.id)} aria-current={section===item.id?"page":undefined}><Glyph name={item.icon}/><span>{item.name}</span></a>)}
       </nav>
       <div className={s.account}><img src="/academy/mentor-1.webp" width="62" height="62" alt=""/><div><strong>{!ready?"Загрузка…":session?"Учебный аккаунт":"Гостевое обучение"}</strong><p>{!ready?"Проверяем вход":session?"Прогресс связан с твоим аккаунтом.":"Начни без регистрации."}</p></div>{ready&&!session&&<a href="/account?mode=signup">Создать аккаунт →</a>}</div>
       <a className={s.help} href="/faith">Во что я верю · основы учения →</a>
       <a className={s.help} href="/contact#tech-support">Связаться с поддержкой →</a>
     </aside>
     <main className={s.content} id="school-content">
       {authError&&<p role="status" className={s.alert}>Не удалось проверить вход. Открой личное пространство и попробуй снова.</p>}
       {section==="home"?<>
         <header className={s.hero}><div><small>Духовное образование</small><h1>Школа единения<br/>со Христом<span>.</span></h1><p>Познавай Иисуса, исследуй Писание и учись жить в Нём. От первых шагов веры до служения людям — в своём темпе.</p><div className={s.heroActions}><a className={s.primary} href="/academy?section=programs&course=union">Начать главный путь →</a><a className={s.secondary} href="/academy?section=intro">Я только знакомлюсь с верой</a></div></div><div className={s.art}><span aria-hidden="true" className={s.orbit}/><img src="/academy/mentor-4.webp" alt="Мультяшный Даниил с Библией" width="280" height="280"/></div></header>
         <div className={s.stats}><div><strong>{summary.courses}</strong><span>учебных программ</span></div><div><strong>{summary.lessons}</strong><span>уроков академии</span></div><div><strong>8</strong><span>вводных уроков</span></div></div>
         <section className={s.pathSection} aria-labelledby="school-paths"><div className={s.heading}><h2 id="school-paths">Выбери школу</h2><a href="/academy?section=programs">Все программы →</a></div><div className={s.paths}>
           {summary.paths.map((path,i)=><article className={s.path} key={path.id} data-tone={path.tone} data-main={i===0}><img src={"/academy/mentor-"+path.art+".webp"} alt="" width="110" height="110" loading="lazy"/><div><h3>{path.title}</h3><p>{path.description}</p><small>{countLabel(path.programCount,["программа","программы","программ"])} · {countLabel(path.lessonCount,["урок","урока","уроков"])}</small><div className={s.pathActions}>{path.id==="beginners"&&<a className={s.primary} href="/academy?section=intro">Вводный курс →</a>}<a className={path.id==="beginners"?s.secondary:s.primary} href={"/academy?section=programs&track="+path.id}>{path.id==="beginners"?"Другие программы":"Открыть школу"} →</a></div></div></article>)}
         </div></section>
         <section className={s.quickTools} aria-label="Мои учебные инструменты"><a href="/academy?section=programs"><Glyph name="books"/><strong>Продолжить обучение</strong><span>Программы, уроки и прогресс →</span></a><a href="/academy?section=achievements"><Glyph name="award"/><strong>Мои достижения</strong><span>Учебные награды →</span></a><a href="/academy?section=bible"><Glyph name="bible"/><strong>Библия</strong><span>Открыть Писание →</span></a></section>
         <div className={s.note}><img src="/academy/mentor-2.webp" alt="" width="64" height="64"/><div><strong>Даниил: учись из любви, а не ради награды.</strong><p>Текстовые уроки и тесты — учебные материалы, проходящие редакционную проверку. Богословская проверка каждого урока пока не подтверждена. Авторские аудио и видео появятся по мере публикации. Учебные отметки не измеряют твою веру или ценность перед Богом.</p></div></div>
       </>:<>
         <div className={s.heading}><a className={s.back} href="/academy">← Учебный путь</a>{track&&<span className={s.track}>{track.title}</span>}</div>
         {section==="intro"?<DiscipleshipCourse/>:!ready?<div className={s.alert} role="status">Проверяем учебный аккаунт…</div>:section==="bible"?<BibleCenter userId={session?.user.id}/>:<LearningSpace key={programKey} userId={session?.user.id} achievements={section==="achievements"} standalone scope={track?.courses}/>}
       </>}
       <footer className={s.footer}><a href="/">На сайт Даниила →</a><a href="/account">Моё пространство</a><a href="/contact#tech-support">Поддержка</a><a href="/academy?section=legacy">Прежний кабинет мобильного приложения</a></footer>
     </main>
   </div>
 </div>
}
