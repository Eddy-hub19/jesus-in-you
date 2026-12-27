"use client"
import {useEffect,useMemo,useState} from "react"
import catalog from "@/data/academy-catalog.json"
import {academyClient} from "@/lib/academy-browser"
import {readNote,writeNote,type Note} from "@/lib/hub-client.mjs"
import LivingDaniil from "./LivingDaniil"
import AcademyGroups from "./AcademyGroups"
import UnionVerseStudy from "./UnionVerseStudy"
import StudyConnectionMap from "./StudyConnectionMap"
import UnionSchoolOverview from "./UnionSchoolOverview"
import {useAcademyCelebration} from "./AcademyCelebration"


type Lesson=typeof catalog[number]["lessons"][number]
type Progress={display_name:string;completed:string[];results:Record<string,{score:number;total:number;date:string;attempts:number}>;favorites:string[];updated_at:string}
const norm=(s:string)=>s.toLowerCase().normalize("NFC").replace(/ё/g,"е").replace(/[^\p{L}\p{N}:]+/gu," ").trim()
const panel={border:"1px solid #e8dccb",background:"#fffaf2",borderRadius:20,padding:18,margin:"12px 0",color:"#332b27"} as const
const button={border:"1px solid #b98a6d",borderRadius:12,padding:"10px 15px",background:"#f5e1d3",color:"#332b27",cursor:"pointer",margin:4} as const
const field={border:"1px solid #cdbfae",borderRadius:12,padding:12,width:"100%",background:"#fffdf8",color:"#332b27"} as const
const localKey="ci-web-academy-progress-v1"
const initial=():Progress=>({display_name:"",completed:[],results:{},favorites:[],updated_at:""})
const flat=catalog.flatMap(t=>t.lessons.map((l,i)=>({...l,track:t.id,index:i,program:t.title})))
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]||c))
function downloadLesson(l:Lesson){
 const html='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(l.title)+'</title><style>body{max-width:680px;margin:32px auto;padding:16px;background:#fffaf2;color:#332b27;font:18px/1.65 system-ui}</style><p>Христос в тебе · Академия</p><h1>'+escape(l.title)+'</h1><p>'+escape(l.referenceLabels.join(" · "))+'</p>'+l.body.map(p=>'<p>'+escape(p)+'</p>').join("")+'<h2>Практика</h2><p>'+escape(l.practice)+'</p><h2>Размышление</h2><p>'+escape(l.reflection)+'</p><h2>Молитва</h2><p>'+escape(l.prayer)+'</p></html>'
 const url=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="christ-in-you-lesson.html";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
export default function AcademyPortal({initialLesson=""}:{initialLesson?:string}){
 const initialId=flat.some(l=>l.id===initialLesson)?initialLesson:""
 const {celebrate,overlay,settings}=useAcademyCelebration()
 const [client]=useState(academyClient),[user,setUser]=useState<{id:string;email?:string}|null>(null)
 const [progress,setProgress]=useState<Progress>(initial),[revision,setRevision]=useState(""),[ready,setReady]=useState(false)
 const [query,setQuery]=useState(""),[selected,setSelected]=useState<string|null>(initialId||null),[choice,setChoice]=useState<number|null>(null)
 const [tab,setTab]=useState(initialId?"lesson":"cabinet"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false)
 const [publishName,setPublishName]=useState(false),[certificateNumber,setCertificateNumber]=useState("")
 const [note,setNote]=useState(""),[noteRevision,setNoteRevision]=useState<number|null>(null),[pending,setPending]=useState<Note|null>(null)
 const union=catalog.find(t=>t.id==="union")
 const current=flat.find(l=>l.id===selected)
 const results=useMemo(()=>{const words=norm(query).split(" ").filter(Boolean);return words.length?flat.filter(l=>words.every(w=>norm([l.title,l.program,...l.body,l.practice,l.reflection,...l.referenceLabels].join(" ")).includes(w))).slice(0,40):flat.slice(0,20)},[query])
 useEffect(()=>{try{const raw=localStorage.getItem(localKey);if(raw){const p=JSON.parse(raw);if(Array.isArray(p.completed))setProgress({...initial(),...p});}}catch{setMessage("Локальное хранилище недоступно.")}setReady(true);return()=>{void client.auth.stopAutoRefresh()}},[client])
 function localSave(p:Progress){setProgress(p);if(!user){try{localStorage.setItem(localKey,JSON.stringify(p))}catch{setMessage("Не удалось сохранить на устройстве.")}}}
 async function run(fn:()=>Promise<void>){if(busy)return;setBusy(true);setMessage("");try{await fn()}catch(e){setMessage(e instanceof Error&&e.message==="conflict"?"Версия изменилась в другом месте. Войди заново и проверь данные.":"Не удалось выполнить действие. Проверь подключение и повтори.")}finally{setBusy(false)}}
 async function login(){await run(async()=>{const {data,error}=await client.auth.signInWithPassword({email:email.trim(),password});if(error||!data.user)throw error||Error("login");
  const r=await client.from("learner_progress").select("display_name,completed,results,favorites,updated_at").eq("user_id",data.user.id).maybeSingle();if(r.error){await client.auth.signOut({scope:"local"});throw r.error}
  setProgress(r.data?{...initial(),...r.data}:initial());setRevision(r.data?.updated_at||"");setUser({id:data.user.id,email:data.user.email});setPassword("");setMessage("Аккаунт открыт. Прогресс загружен из облака.");
 })}
 async function logout(){await run(async()=>{await client.auth.signOut({scope:"local"});setUser(null);setRevision("");setNote("");setNoteRevision(null);setPending(null);let p=initial();try{const raw=localStorage.getItem(localKey);if(raw)p={...p,...JSON.parse(raw)}}catch{}setProgress(p);setMessage("Выход выполнен.");})}
 async function sync(){if(!user)return;await run(async()=>{
  const stamp=new Date().toISOString(),payload={display_name:progress.display_name.slice(0,40),completed:progress.completed,results:progress.results,favorites:progress.favorites,updated_at:stamp}
  const q=client.from("learner_progress")
  const r=revision?await q.update(payload).eq("user_id",user.id).eq("updated_at",revision).select("updated_at").maybeSingle():await q.insert({...payload,user_id:user.id}).select("updated_at").single()
  if(r.error?.code==="23505"||(!r.error&&!r.data))throw Error("conflict");if(r.error)throw r.error;setRevision(r.data!.updated_at);setMessage("Учебный прогресс сохранён в аккаунте.");
 })}
 function openLesson(id:string){setSelected(id);setChoice(null);setNote("");setNoteRevision(null);setPending(null);setTab("lesson");setMessage("")}
 function complete(){if(!current||choice!==current.q[2]||progress.completed.includes(current.id))return;
  const completed=[...new Set([...progress.completed,current.id])];localSave({...progress,completed});
  const track=catalog.find(t=>t.id===current.track);
  const finished=track?.lessons.every(l=>completed.includes(l.id));
  celebrate(finished?"badge":"lesson",finished?"Программа завершена":"Урок завершён",finished?track!.title:"Молодец, так держать!");
  setMessage("Урок отмечен пройденным.")}
 async function readCloud(){if(!user||!current)return;await run(async()=>{const n=await readNote(client,user.id,current.id);if(!n){setMessage("Облачной записи пока нет.");return}setPending(n);setMessage("Подтверди загрузку записи, чтобы заменить текст в поле.");})}
 async function saveCloud(){if(!user||!current)return;await run(async()=>{const n=await writeNote(client,user.id,current.id,note,noteRevision);setNoteRevision(n.revision);setMessage("Личная запись сохранена в аккаунте.");})}
 const earned=catalog.filter(t=>t.lessons.every(l=>progress.completed.includes(l.id))&&progress.results["exam:academy-"+t.id]?.total===t.lessons.length&&progress.results["exam:academy-"+t.id]?.score*4>=t.lessons.length*3)
 return <main style={{maxWidth:1000,margin:"auto",padding:"clamp(16px,4vw,36px)",color:"#332b27",lineHeight:1.55}}>
 <a href="/">← На главную</a><header style={{...panel,background:"#f9e3d3",display:"flex",gap:18,alignItems:"center",flexWrap:"wrap"}}>
 <div style={{flex:"0 0 94px",maxWidth:"100%"}}><LivingDaniil rolePortrait="teacher" fallback="/img/daniil-role-teacher-still.webp" waveOnView={false}/></div>
 <div><h1 style={{margin:0}}>Кабинет ученика</h1><p>Даня приветствует тебя в академии «Христос в тебе».</p></div></header>
 <nav aria-label="Разделы кабинета">{[["cabinet","Мой прогресс"],["catalog","Уроки и поиск"],["groups","Группы"],["account","Аккаунт"]].map(([id,label])=><button key={id} style={{...button,background:tab===id?"#e0ebdc":button.background}} onClick={()=>{setTab(id);setMessage("")}}>{label}</button>)}</nav>
 {settings}{overlay}
 {message&&<p role="status">{message}</p>}
 {tab==="account"&&<section style={panel}>{user?<><h2>Аккаунт</h2><p>{user.email}</p><p>Синхронизация переносит учебный прогресс между сайтом и приложением. Заметки сохраняются отдельно по твоему действию.</p><button style={button} disabled={busy} onClick={sync}>Сохранить прогресс в облаке</button><button style={button} disabled={busy} onClick={logout}>Выйти</button></>:<>
 <h2>Вход в существующий аккаунт</h2><p>Адрес и пароль отправляются в Supabase для входа. Учебный прогресс загружается после входа. Локальный прогресс гостя не переносится автоматически.</p>
 <form onSubmit={e=>{e.preventDefault();void login()}}><label>Почта<input style={field} type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
 <label>Пароль<input style={field} type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button style={button} disabled={busy}>Войти</button></form>
 <p>Создать аккаунт можно в пробном приложении. Гостевые отметки хранятся в этом браузере.</p><a href="https://christ-in-you-mobile-test.fairyak131.chatgpt.site">Пробное приложение</a></>}</section>}
 {tab==="cabinet"&&<>{union&&<UnionSchoolOverview lessons={union.lessons} completed={progress.completed} mode="intro" onProgram={()=>setTab("school")} onLesson={openLesson}/>}<section style={panel}><h2>{progress.display_name||"Ученик"}</h2><p>Уроков пройдено · {flat.filter(l=>progress.completed.includes(l.id)).length} из {flat.length}</p>
 <progress value={flat.filter(l=>progress.completed.includes(l.id)).length} max={flat.length} style={{width:"100%"}}/>
 <p>Свидетельств по учебным отметкам · {earned.length}</p>{earned.map(t=><div key={t.id}><p>✓ {t.title}</p>{user&&<button style={button} disabled={busy} onClick={()=>run(async()=>{const {data,error}=await client.rpc("ciy_issue_certificate",{p_track:t.id,p_publish_name:publishName});if(error)throw error;setCertificateNumber(String(data));celebrate("certificate","Свидетельство получено",t.title);setMessage("Номер получен.")})}>Получить проверяемый номер</button>}</div>)}
 {!!earned.length&&user&&<label><input type="checkbox" checked={publishName} onChange={e=>setPublishName(e.target.checked)}/> Показывать имя при публичной проверке номера</label>}
 {certificateNumber&&<p>Номер · <code>{certificateNumber}</code></p>}<p><a href="/verify-certificate">Проверить номер свидетельства</a></p>
 <h3>Последние экзамены</h3>{Object.entries(progress.results).filter(([id])=>id.startsWith("exam:")).sort((a,b)=>b[1].date.localeCompare(a[1].date)).slice(0,5).map(([id,r])=><p key={id}>{id.slice(5)} · {r.score}/{r.total}</p>)}
 {user?<button style={button} disabled={busy} onClick={sync}>Сохранить прогресс в аккаунте</button>:<button style={button} onClick={()=>setTab("account")}>Войти для синхронизации</button>}
 </section><section style={panel}><h2>Продолжить обучение</h2>{flat.find(l=>!progress.completed.includes(l.id))?<button style={button} onClick={()=>openLesson(flat.find(l=>!progress.completed.includes(l.id))!.id)}>Открыть следующий урок</button>:<p>Все уроки отмечены.</p>}</section>
 <section style={panel}><h2>Библейский помощник</h2><p>Поиск по текстам академии и связанным местам Писания.</p><button style={button} onClick={()=>{setTab("catalog");setQuery("Римлянам")}}>Искать уроки</button> <a href="/bible-search">Поиск по Библии</a></section></>}
 {tab==="school"&&union&&<><button style={button} onClick={()=>setTab("cabinet")}>← Мой прогресс</button><UnionSchoolOverview lessons={union.lessons} completed={progress.completed} mode="program" onProgram={()=>setTab("school")} onLesson={openLesson}/></>}
 {tab==="catalog"&&<section style={panel}><h2>Уроки академии</h2><input aria-label="Поиск уроков" style={field} placeholder="Тема или название" value={query} onChange={e=>setQuery(e.target.value.slice(0,200))}/>
 {results.map(l=><article key={l.id} style={{...panel,background:"#fffdf8"}}><small>{l.program}{progress.completed.includes(l.id)?" · ✓ Пройден":" "}</small><h3>{l.title}</h3><button style={button} onClick={()=>openLesson(l.id)}>Открыть урок</button></article>)}
 {!results.length&&<p>Совпадений нет.</p>}</section>}
 {tab==="lesson"&&current&&<article style={panel}><button style={button} onClick={()=>setTab(current.track==="union"?"school":"catalog")}>Все уроки программы</button><p>{current.program}</p><h2>{current.title}</h2>
 <p>Писание · {current.referenceLabels.join(" · ")}</p>{current.track==="union"&&<><UnionVerseStudy lessonId={current.id}/><StudyConnectionMap key={current.id} lessonId={current.id}/></>} {current.body.map((p,i)=><p key={i}>{p}</p>)}
 <h3>Практика</h3><p>{current.practice}</p><h3>Размышление</h3><p>{current.reflection}</p><h3>Молитва</h3><p>{current.prayer}</p>
 <button style={button} onClick={()=>downloadLesson(current)}>Скачать урок для чтения без интернета</button>
 <h3>{String(current.q[0])}</h3>{(current.q[1] as string[]).map((a,i)=><button key={a} style={{...button,display:"block",background:choice===i?"#e0ebdc":button.background}} onClick={()=>setChoice(i)}>{a}</button>)}
 {choice!==null&&<p>{choice===current.q[2]?"Верно!":"Попробуй ещё раз."} {String(current.q[3])}</p>}
 <button style={button} disabled={choice!==current.q[2]||!ready||progress.completed.includes(current.id)} onClick={complete}>Отметить пройденным</button>
 <section style={panel}><h3>Тетрадь ученика</h3><p>Текст остаётся в этом поле до сохранения в аккаунте. Облачная запись доступна только владельцу.</p>
 <textarea style={{...field,minHeight:130}} maxLength={10000} value={note} onChange={e=>setNote(e.target.value)} placeholder="Мои выводы и вопросы"/>
 {user?<><button style={button} disabled={busy} onClick={readCloud}>Загрузить из облака</button><button style={button} disabled={busy||!note.trim()||!!pending} onClick={saveCloud}>Сохранить в облаке</button>
 {pending&&<><p>Заменить текст в поле облачной записью?</p><button style={button} onClick={()=>{setNote(pending.body);setNoteRevision(pending.revision);setPending(null)}}>Заменить</button><button style={button} onClick={()=>setPending(null)}>Отмена</button></>}</>:<button style={button} onClick={()=>setTab("account")}>Войти для сохранения заметки</button>}</section>
 </article>}
 {tab==="groups"&&(user?<AcademyGroups client={client} userId={user.id} lessons={flat} openLesson={openLesson}/>:<section style={panel}><p>Для участия в группе нужен аккаунт.</p><button style={button} onClick={()=>setTab("account")}>Войти</button></section>)}
 </main>
}
