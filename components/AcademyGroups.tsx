"use client"
import {useEffect,useState} from "react"
import type {SupabaseClient} from "@supabase/supabase-js"
import {listGroups,groupDetails,groupAction,postMessage,type Group,type Task,type Done,type Message} from "@/lib/hub-client.mjs"
type Lesson={id:string;title:string;track:string;index:number}
const box={padding:16,border:"1px solid #e8dccb",borderRadius:18,background:"#fffaf2",margin:"12px 0"} as const
const btn={padding:"9px 14px",border:"1px solid #bd987f",borderRadius:12,background:"#f5e1d3",color:"#332b27",cursor:"pointer",margin:4} as const
const input={padding:10,border:"1px solid #bd987f",borderRadius:10,background:"#fffdf8",color:"#332b27",width:"100%"} as const
export default function AcademyGroups({client,userId,lessons,openLesson}:{client:SupabaseClient;userId:string;lessons:Lesson[];openLesson:(id:string)=>void}){
 const [groups,setGroups]=useState<Group[]>([]),[selected,setSelected]=useState<Group|null>(null)
 const [detail,setDetail]=useState<{tasks:Task[];done:Done[];messages:Message[]}|null>(null)
 const [title,setTitle]=useState(""),[invite,setInvite]=useState(""),[code,setCode]=useState(""),[query,setQuery]=useState(""),[body,setBody]=useState(""),[name,setName]=useState("")
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("")
 async function refresh(id?:string){const rows=await listGroups(client);setGroups(rows);const g=rows.find(x=>x.id===id)||null;setSelected(g);setDetail(g?await groupDetails(client,g.id):null)}
 useEffect(()=>{let active=true;listGroups(client).then(g=>{if(active)setGroups(g)}).catch(()=>{if(active)setMessage("Не удалось загрузить группы.")});return()=>{active=false}},[client])
 async function run(fn:()=>Promise<void>){if(busy)return;setBusy(true);setMessage("");try{await fn()}catch{setMessage("Не удалось выполнить действие. Проверь подключение и код приглашения.")}finally{setBusy(false)}}
 const owner=selected?.owner_id===userId
 return <section><h2>Группы ученичества</h2>{message&&<p role="status">{message}</p>}
 {!selected?<><div style={box}><h3>Создать группу</h3><input style={input} value={title} maxLength={100} onChange={e=>setTitle(e.target.value)} placeholder="Название группы"/>
 <button style={btn} disabled={busy||!title.trim()} onClick={()=>run(async()=>{const r=await groupAction(client,"ciy_create_group",{p_title:title}) as {group_id:string;invite_code:string}[];setCode(r[0].invite_code);setTitle("");await refresh(r[0].group_id)})}>Создать</button></div>
 <div style={box}><h3>Вступить по приглашению</h3><input style={input} value={invite} onChange={e=>setInvite(e.target.value)} placeholder="Код приглашения"/>
 <p>Наставник увидит твои отметки по заданиям. Сообщения группы видны её участникам.</p>
 <button style={btn} disabled={busy||!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(invite.trim())} onClick={()=>run(async()=>{const id=await groupAction(client,"ciy_join_group",{p_code:invite.trim()}) as string;setInvite("");await refresh(id)})}>Вступить</button></div>
 {groups.map(g=><button key={g.id} style={btn} disabled={busy} onClick={()=>run(()=>refresh(g.id))}>{g.title}</button>)}</>:<>
 <button style={btn} disabled={busy} onClick={()=>{setSelected(null);setDetail(null);setCode("")}}>Все группы</button>
 <div style={box}><h3>{selected.title}</h3>{owner&&<><button style={btn} disabled={busy} onClick={()=>run(async()=>setCode(String(await groupAction(client,"ciy_rotate_invite",{p_group:selected.id}))))}>Обновить код приглашения</button>{code&&<p>Код для приглашения · <code>{code}</code></p>}</>}</div>
 {owner&&<div style={box}><h3>Назначить урок</h3><input style={input} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Название урока"/>
 {query.trim()&&lessons.filter(l=>l.title.toLowerCase().includes(query.trim().toLowerCase())).slice(0,8).map(l=><p key={l.id}>{l.title} <button style={btn} disabled={busy} onClick={()=>run(async()=>{await groupAction(client,"ciy_add_task",{p_group:selected.id,p_title:l.title,p_track:l.track,p_lesson:l.index});setQuery("");await refresh(selected.id)})}>Назначить</button></p>)}</div>}
 <h3>Задания</h3>{detail?.tasks.map(t=>{const mine=detail.done.some(d=>d.task_id===t.id&&d.user_id===userId),lesson=lessons.find(l=>l.track===t.track&&l.index===t.lesson);return <div key={t.id} style={box}><strong>{t.title}</strong><p>Отметок · {detail.done.filter(d=>d.task_id===t.id).length}</p>
 {lesson&&<button style={btn} onClick={()=>openLesson(lesson.id)}>Открыть урок</button>}<button style={btn} disabled={busy} onClick={()=>run(async()=>{await groupAction(client,"ciy_set_task",{p_task:t.id,p_done:!mine});await refresh(selected.id)})}>{mine?"Снять отметку":"Отметить выполненным"}</button></div>})}
 <div style={box}><h3>Обсуждение</h3><p>Сообщения видны участникам группы.</p><input style={input} value={name} maxLength={40} onChange={e=>setName(e.target.value)} placeholder="Имя для группы"/>
 <textarea style={input} value={body} maxLength={2000} onChange={e=>setBody(e.target.value)} placeholder="Сообщение группе"/>
 <button style={btn} disabled={busy||!name.trim()||!body.trim()} onClick={()=>run(async()=>{await postMessage(client,selected.id,userId,name.trim(),body.trim());setBody("");await refresh(selected.id)})}>Опубликовать для группы</button>
 {detail?.messages.map(m=><p key={m.id}><strong>{m.display_name}</strong> · {m.body}</p>)}</div>
 {!owner&&<button style={btn} disabled={busy} onClick={()=>run(async()=>{await groupAction(client,"ciy_leave_group",{p_group:selected.id});await refresh()})}>Покинуть группу</button>}</>}
 </section>
}
