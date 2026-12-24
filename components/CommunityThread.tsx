"use client"

import { useActionState, useState } from "react"
import { submitComment, submitPrayer, type CommunityState } from "@/app/community/actions"
import type { Topic, Comment } from "@/lib/community"
import s from "./Community.module.css"

const date = (v:string) => new Date(v).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric",timeZone:"Europe/Rome"})
function MessageForm({action,prayer=false,reply=false,prefill=""}:{action:(s:CommunityState,fd:FormData)=>Promise<CommunityState>;prayer?:boolean;reply?:boolean;prefill?:string}) {
  const [state,dispatch,pending] = useActionState(action,null)
  const [again,setAgain] = useState(false)
  const [body,setBody] = useState(prefill)
  if(state?.ok&&!again) return <div className={s.notice} role="status"><p>{state.msg}</p><button className="chip" type="button" onClick={()=>{setAgain(true);setBody("")}}>Написать ещё</button></div>
  const max=prayer?1500:1000
  return <form className={s.form} action={dispatch} onSubmit={()=>setAgain(false)}>
    <label>{prayer?"Молитвенная просьба":reply?"Ваш ответ":"Ваш комментарий"}
      <textarea name="body" value={body} onChange={e=>setBody(e.target.value)} minLength={prayer?10:2} maxLength={max} rows={prayer?4:3} required placeholder={prayer?"За что помолиться?": "Поделитесь мыслью, поддержкой или ободрением…"}/></label>
    <label>Имя или псевдоним <small>(необязательно)</small><input name="display_name" maxLength={60} placeholder="Аноним"/></label>
    <label className={s.check}><input name="consent" type="checkbox" required/><span>Разрешаю опубликовать этот текст и указанное имя. Не указывайте чужие личные данные, телефоны или адреса.</span></label>
    <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="qa__hp"/>
    <button className="btn btn--accent" disabled={pending}>{pending?"Отправляю…":prayer?"Отправить просьбу":reply?"Отправить ответ":"Оставить комментарий"}</button>
    <small>Без регистрации · появится после проверки модератором.</small>
    {state&&!state.ok&&<p role="alert" className={s.error}>{state.msg}</p>}
  </form>
}

export function PrayerForm(){return <MessageForm action={submitPrayer} prayer/>}

export default function CommunityThread({topic,comments}:{topic:Topic;comments:Comment[]}) {
  const [reply,setReply]=useState<number|null>(null)
  const [open,setOpen]=useState(false)
  const [support,setSupport]=useState(false)
  const roots=comments.filter(c=>c.parent_id===null)
  const render=(c:Comment)=><><div className={s.byline}><b>{c.display_name||"Аноним"}</b><time dateTime={c.created_at}>{date(c.created_at)}</time></div><p className={s.body}>{c.body}</p></>
  return <section className={s.thread} aria-label="Комментарии">
    <h3>Комментарии ({comments.length})</h3>
    {!roots.length&&<p className={s.muted}>Пока нет комментариев. Поддержите человека первым.</p>}
    <ul className={s.comments}>{roots.map(c=><li key={c.id} className={s.comment}>
      {render(c)}
      <button type="button" className="chip" aria-expanded={reply===c.id} onClick={()=>setReply(reply===c.id?null:c.id)}>Ответить</button>
      {reply===c.id&&<MessageForm action={submitComment.bind(null,topic,c.id)} reply/>}
      {comments.some(r=>r.parent_id===c.id)&&<ul className={s.replies}>{comments.filter(r=>r.parent_id===c.id).map(r=><li key={r.id}>{render(r)}</li>)}</ul>}
    </li>)}</ul>
    <button className="btn btn--outline" type="button" aria-expanded={open} onClick={()=>{setOpen(!open);setSupport(false)}}>{open?"Скрыть форму":"Написать комментарий"}</button>
    {topic.kind==="prayer"&&!open&&<button type="button" className="chip chip--sage" style={{margin:8}} onClick={()=>{setSupport(true);setOpen(true)}}>Молюсь за тебя</button>}
    {open&&<MessageForm key={support?"support":"comment"} prefill={support?"Молюсь за тебя!":""} action={submitComment.bind(null,topic,null)}/> }
  </section>
}
