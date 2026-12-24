"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { moderateCommunity } from "@/app/community/actions"
import type { AdminComment,AdminPrayer,ModerationStatus } from "@/lib/community"
import s from "./Community.module.css"
const label:Record<ModerationStatus,string>={pending:"На проверке",published:"Опубликовано",hidden:"Скрыто"}
function Controls({kind,id,status}:{kind:"prayer"|"comment";id:number;status:ModerationStatus}){
  const [busy,setBusy]=useState(false),[msg,setMsg]=useState("")
  const router=useRouter()
  async function change(next:ModerationStatus){setBusy(true);setMsg("");try{const r=await moderateCommunity(kind,id,next);setMsg(r?.msg||"");if(r?.ok)router.refresh()}catch{setMsg("Не удалось сохранить.")}finally{setBusy(false)}}
  return <><p><b>{label[status]}</b></p><div className={s.controls}>
    {status!=="published"&&<button className="btn btn--accent" disabled={busy} onClick={()=>void change("published")}>Опубликовать</button>}
    {status!=="hidden"&&<button className="btn btn--outline" disabled={busy} onClick={()=>void change("hidden")}>Скрыть</button>}
    {status!=="pending"&&<button className="chip" disabled={busy} onClick={()=>void change("pending")}>На проверку</button>}
  </div><p role="status">{msg}</p></>
}
export default function AdminCommunity({available,prayers,comments,questions}:{available:boolean;prayers:AdminPrayer[];comments:AdminComment[];questions:{id:number;question:string;is_published:boolean}[]}){
  const [filter,setFilter]=useState<"all"|ModerationStatus>("pending")
  if(!available)return <section className="adm-sec"><h2>Обсуждения</h2><p>Чтобы включить обсуждения, примените в базе сайта файл <code>supabase/migration_community.sql</code>.</p></section>
  const show=(r:{status:ModerationStatus})=>filter==="all"||r.status===filter
  return <section className={s.admin}><h2>Обсуждения сообщества</h2><p>Проверяйте публикации, удаляя из публичного пространства сообщения с личными данными, спамом и оскорблениями. Скрытие темы также скрывает все ответы.</p>
    <label>Показать <select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="pending">На проверке</option><option value="published">Опубликованные</option><option value="hidden">Скрытые</option><option value="all">Все</option></select></label>
    <h3>Молитвенные нужды ({prayers.filter(show).length})</h3>
    {prayers.filter(show).map(p=><article key={p.id}><b>{p.display_name||"Аноним"}</b><p>{p.body}</p><Controls kind="prayer" id={p.id} status={p.status}/></article>)}
    <h3>Комментарии ({comments.filter(show).length})</h3>
    {comments.filter(show).map(c=><article key={c.id}><h3>{c.question_id!==null?"Вопрос: "+(questions.find(q=>q.id===c.question_id)?.question||"№"+c.question_id):"Молитвенная просьба: "+(prayers.find(p=>p.id===c.prayer_id)?.body||"№"+c.prayer_id)}</h3>
      <b>{c.display_name||"Аноним"}{c.parent_id!==null?" · Ответ на комментарий №"+c.parent_id:""}</b><p>{c.body}</p><Controls kind="comment" id={c.id} status={c.status}/></article>)}
  </section>
}
