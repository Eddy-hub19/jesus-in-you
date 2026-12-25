"use client"
import {useCallback,useEffect,useRef,useState} from "react"
import {memberClient} from "@/lib/member-client"
import {chatState,normalizeChatDraft,validChatDraft,filterChatThreads,shouldRefreshChat} from "./chat-state.mjs"
import type {ChatThread,Consent} from "./chat-state.mjs"
import s from "./MemberSpace.module.css"
import c from "./MemberChat.module.css"
type Person={user_id:string;username:string;display_name:string;avatar:number}
type Message={id:string;sender_id:string;body:string;created_at:string}
const threadFields="id,requester_id,recipient_id,requester_consent,recipient_consent,created_at,updated_at"
const pageSize=25
const date=(v:string)=>new Date(v).toLocaleString("ru-RU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})
const uuid=(v:string)=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v)

async function assertUser(id:string){
 const {data:{user},error}=await memberClient().auth.getUser()
 if(error||user?.id!==id)throw Error("session")
}

export default function MemberChat({userId,to}:{userId:string;to?:string}){
 const [threads,setThreads]=useState<ChatThread[]>([]),[people,setPeople]=useState<Record<string,Person>>({}),[target,setTarget]=useState<Person|null>(null),[targetAvailable,setTargetAvailable]=useState(false),[selected,setSelected]=useState(""),[page,setPage]=useState(0),[more,setMore]=useState(false),[pref,setPref]=useState(false),[prefExists,setPrefExists]=useState(false),[loading,setLoading]=useState(true),[failure,setFailure]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState("")
 const [messages,setMessages]=useState<Message[]>([]),[messageState,setMessageState]=useState(""),[older,setOlder]=useState(false),[messagePage,setMessagePage]=useState(0),[draft,setDraft]=useState("")
 const [search,setSearch]=useState(""),[filter,setFilter]=useState<"all"|"open"|"pending"|"blocked">("all"),[autoRefresh,setAutoRefresh]=useState(true),[refreshNote,setRefreshNote]=useState("")
 const requests=useRef(0),msgRequests=useRef(0),alive=useRef(false),inFlight=useRef(false),polling=useRef(false)
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;++requests.current;++msgRequests.current}},[])
 const load=useCallback(async()=>{
  const seq=++requests.current
  setLoading(true);setFailure(false)
  try{
   await assertUser(userId)
   const db=memberClient()
   const [list,setting]=await Promise.all([
    db.from("member_chat_threads").select(threadFields).or("requester_id.eq."+userId+",recipient_id.eq."+userId).order("updated_at",{ascending:false}).order("id",{ascending:false}).range(page*pageSize,page*pageSize+pageSize),
    db.from("member_chat_settings").select("accept_requests").eq("user_id",userId).maybeSingle()
   ])
   if(list.error||setting.error)throw Error("load")
   const rows=(list.data??[]) as ChatThread[]
   const ids=[...new Set(rows.slice(0,pageSize).map(t=>chatState(t,userId)?.peerId).filter((v):v is string=>!!v))]
   const found:Record<string,Person>={}
   if(ids.length){
    const p=await db.from("member_profiles").select("user_id,username,display_name,avatar").eq("is_public",true).in("user_id",ids)
    if(p.error)throw p.error
    for(const person of p.data??[])found[person.user_id]=person as Person
   }
   let dest:Person|null=null,available=false,match:ChatThread|undefined
   if(to&&/^[a-z0-9_]{3,24}$/.test(to)){
    const p=await db.from("member_profiles").select("user_id,username,display_name,avatar").eq("username",to).eq("is_public",true).maybeSingle()
    if(p.error)throw p.error
    if(p.data&&p.data.user_id!==userId){
     dest=p.data as Person
     found[dest.user_id]=dest
     const pair=await db.from("member_chat_threads").select(threadFields)
      .or("and(requester_id.eq."+userId+",recipient_id.eq."+dest.user_id+"),and(requester_id.eq."+dest.user_id+",recipient_id.eq."+userId+")").maybeSingle()
     if(pair.error)throw pair.error
     match=(pair.data??undefined) as ChatThread|undefined
     if(!match){const opt=await db.from("member_chat_settings").select("accept_requests").eq("user_id",dest.user_id).eq("accept_requests",true).maybeSingle();if(opt.error)throw opt.error;available=!!opt.data}
    }
   }
   if(!alive.current||seq!==requests.current)return
   const slice=rows.slice(0,pageSize)
   setThreads(match&&!slice.some(t=>t.id===match!.id)?[match,...slice]:slice)
   setMore(rows.length>pageSize);setPeople(found);setPref(!!setting.data?.accept_requests);setPrefExists(!!setting.data);setTarget(dest);setTargetAvailable(available)
   if(match)setSelected(v=>v||match!.id)
  }catch{if(alive.current&&seq===requests.current)setFailure(true)}
  finally{if(alive.current&&seq===requests.current)setLoading(false)}
 },[userId,to,page])
 useEffect(()=>{void load();return()=>{++requests.current}},[load])
 const thread=threads.find(t=>t.id===selected),state=chatState(thread,userId)
 const loadMessages=useCallback(async(quiet=false)=>{
  if(quiet&&polling.current)return
  const seq=++msgRequests.current
  if(quiet)polling.current=true
  else {setMessageState("loading");setMessages([]);setOlder(false);setRefreshNote("")}
  try{
   if(!selected||!uuid(selected)){setMessageState("");return}
   await assertUser(userId)
   const db=memberClient()
   const [result,pair]=await Promise.all([
    db.from("member_chat_messages").select("id,sender_id,body,created_at").eq("thread_id",selected).order("created_at",{ascending:false}).order("id",{ascending:false}).range(messagePage*40,messagePage*40+40),
    db.from("member_chat_threads").select(threadFields).eq("id",selected).maybeSingle()
   ])
   if(result.error||pair.error)throw Error("load")
   if(!alive.current||seq!==msgRequests.current||(quiet&&inFlight.current))return
   if(!pair.data||!chatState(pair.data as ChatThread,userId)){
    setThreads(prev=>prev.filter(t=>t.id!==selected));setMessages([]);setOlder(false);setMessageState("error");setRefreshNote("");return
   }
   setThreads(prev=>prev.map(t=>t.id===selected?pair.data as ChatThread:t))
   setOlder((result.data??[]).length>40)
   const next=(result.data??[]).slice(0,40).reverse() as Message[]
   setMessages(prev=>prev.length===next.length&&prev.every((m,i)=>m.id===next[i].id&&m.body===next[i].body)?prev:next)
   setMessageState("ready")
   if(quiet)setRefreshNote("")
  }catch{
   if(alive.current&&seq===msgRequests.current){
    // Avoid retaining private data after an unsuccessful authenticated read.
    setMessages([]);setOlder(false);setMessageState("error")
    if(quiet)setRefreshNote("Автообновление недоступно. Проверь подключение или войди заново.")
   }
  }finally{if(quiet)polling.current=false}
 },[selected,userId,messagePage])
 useEffect(()=>{void loadMessages();return()=>{++msgRequests.current}},[loadMessages])
 useEffect(()=>{
  if(!autoRefresh||!thread||messagePage!==0)return
  const refresh=()=>{
   if(shouldRefreshChat({visible:document.visibilityState==="visible",busy:inFlight.current||polling.current||loading||messageState==="loading",selected:!!selected,latest:messagePage===0,enabled:autoRefresh}))void loadMessages(true)
  }
  const timer=window.setInterval(refresh,30000)
  document.addEventListener("visibilitychange",refresh)
  return ()=>{window.clearInterval(timer);document.removeEventListener("visibilitychange",refresh)}
 },[autoRefresh,thread?.id,selected,messagePage,loading,messageState,loadMessages])
 function choose(id:string){if(id===selected&&messagePage===0)return;++msgRequests.current;setRefreshNote("");setSelected(id);setMessagePage(0);setDraft("");setStatus("");setMessages([])}
 async function action(run:()=>Promise<void>){
  if(inFlight.current)return
  inFlight.current=true;setBusy(true);setStatus("")
  try{await assertUser(userId);await run()}
  catch{if(alive.current)setStatus("Действие не выполнено. Возможно, изменились настройки доступа или достигнут лимит. Обнови страницу и попробуй позже.")}
  finally{inFlight.current=false;if(alive.current)setBusy(false)}
 }
 async function togglePreference(){
  await action(async()=>{
   const db=memberClient(),next=!pref
   const result=prefExists?await db.from("member_chat_settings").update({accept_requests:next}).eq("user_id",userId).select("accept_requests").single():await db.from("member_chat_settings").insert({accept_requests:next}).select("accept_requests").single()
   if(result.error||!result.data)throw Error("pref")
   if(alive.current){setPref(!!result.data.accept_requests);setPrefExists(true);setStatus("Настройка сохранена.")}
  })
 }
 async function invite(){
  if(!target||!targetAvailable||!window.confirm("Отправить приглашение к личной переписке? Текст появится только после согласия участника."))return
  await action(async()=>{
   const {data,error}=await memberClient().from("member_chat_threads").insert({recipient_id:target.user_id}).select(threadFields).single()
   if(error||!data)throw Error("invite")
   if(alive.current){choose(data.id);setTargetAvailable(false);setStatus("Приглашение отправлено. Ожидаем согласия участника.");await load()}
  })
 }
 async function consent(value:Consent){
  if(!thread||!state)return
  if(value==="blocked"&&!window.confirm("Заблокировать личную переписку? Новые сообщения будут запрещены обеим сторонам. Уже отправленные останутся в истории."))return
  await action(async()=>{
   const {data,error}=await memberClient().from("member_chat_threads").update({[state.field]:value}).eq("id",thread.id).select(threadFields).single()
   if(error||!data)throw Error("consent")
   if(alive.current){setThreads(prev=>prev.map(t=>t.id===data.id?data as ChatThread:t));setStatus(value==="blocked"?"Личная переписка заблокирована.":value==="pending"?"Переписка приостановлена. Для возобновления требуется согласие.":"Согласие сохранено.")}
  })
 }
 async function send(){
  if(!thread||!state?.canSend||!validChatDraft(draft))return
  await action(async()=>{
   const {error}=await memberClient().from("member_chat_messages").insert({thread_id:thread.id,body:normalizeChatDraft(draft)})
   if(error)throw error
   if(alive.current){setDraft("");setMessagePage(0);setStatus("Сообщение отправлено.");if(messagePage===0)await loadMessages();await load()}
  })
 }
 const visibleThreads=filterChatThreads(threads,userId,people,search,filter)
 const targetHasThread=target&&threads.some(t=>chatState(t,userId)?.peerId===target.user_id)
 return <div className={c.stack}>
  <section className={s.panel}><div className={c.heading}><div><h2>Личные сообщения</h2><p>Общайся с теми, кто согласился на переписку.</p></div><button className={s.secondary} type="button" disabled={busy||loading} onClick={()=>{void load();if(selected)void loadMessages()}}>Обновить</button></div>
   {failure?<p role="alert" className={s.notice}>Не удалось загрузить переписку. Нажми «Обновить». Прежние разделы сайта доступны.</p>:<><label className={c.preference}><input type="checkbox" checked={pref} disabled={loading||busy} onChange={()=>void togglePreference()}/><span><strong>Принимать новые приглашения</strong><small>Публичные профили смогут попросить о переписке. Для отправки приглашения тоже нужен публичный профиль. Отключение не закрывает существующие диалоги.</small></span></label>
   <div className={s.actions}><a className={s.secondary} href="/account?view=people">Найти участника →</a><a className={s.link} href="/account?view=privacy">Конфиденциальность</a></div>
   {to&&!targetHasThread&&!loading&&<div className={s.notice}>{target?<><strong>{target.display_name} (@{target.username})</strong><p>{targetAvailable?"Можно отправить приглашение без текста.":"Участник сейчас не принимает новые приглашения."}</p>{targetAvailable&&<button type="button" className={s.button} disabled={busy} onClick={()=>void invite()}>Пригласить к переписке</button>}</>:<p>Профиль недоступен или выбран собственный аккаунт.</p>}</div>}</>}
   <details className={c.privacy}><summary>Как защищена переписка?</summary><p>Сообщения видны только участникам диалога в интерфейсе сайта. Хранятся на сервере с ограничениями доступа, без сквозного шифрования; уполномоченные администраторы инфраструктуры технически могут получить доступ. Не отправляй пароли, банковские данные и другую чувствительную информацию.</p><p>Блокировка прекращает новые личные сообщения; ранее отправленные остаются у обоих участников. Она не скрывает публичные материалы, не блокирует публичные комментарии и не может удалить уже сохранённые копии.</p></details>
  </section>
  {status&&<p role="status" className={s.notice}>{status}</p>}
  {loading?<p role="status">Загружаю диалоги…</p>:!failure&&<div className={c.workspace}>
   <section className={s.panel}><h3>Диалоги</h3>
    {threads.length>0&&<div className={c.inboxControls}><label>Найти в текущем списке<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Имя или @никнейм"/></label><label>Показать<select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">Все диалоги</option><option value="open">Открытые</option><option value="pending">Ожидают согласия</option><option value="blocked">Заблокированные</option></select></label></div>}
    {!threads.length?<p>Пока нет диалогов. Найди участника и предложи общение.</p>:visibleThreads.length===0?<p>Нет совпадений в текущем списке.</p>:<ul className={c.inbox}>{visibleThreads.map(t=>{const st=chatState(t,userId);if(!st)return null;const p=people[st.peerId];return <li key={t.id}><button type="button" aria-pressed={selected===t.id} disabled={busy} onClick={()=>choose(t.id)}><img src={"/img/daniil-white-"+(p&&[0,1,2].includes(p.avatar)?p.avatar:1)+".webp"} alt="" width="42" height="42"/><span><strong>{p?.display_name??"Закрытый профиль"}</strong><small>{st.label}</small></span></button></li>})}</ul>}
    <div className={s.actions}>{page>0&&<button type="button" className={s.secondary} disabled={busy} onClick={()=>{choose("");setPage(p=>p-1)}}>Назад</button>}{more&&<button type="button" className={s.secondary} disabled={busy} onClick={()=>{choose("");setPage(p=>p+1)}}>Дальше</button>}</div>
   </section>
   {thread&&state&&<section className={s.panel}>
    <h3>{people[state.peerId]?.display_name??"Закрытый профиль"}</h3><span className={c.status}>{state.label}</span>
    <div className={s.actions}>{state.mine==="blocked"?<button type="button" className={s.secondary} disabled={busy} onClick={()=>void consent("pending")}>Разблокировать</button>:<>{state.mine==="pending"&&state.other!=="blocked"&&<button type="button" className={s.button} disabled={busy} onClick={()=>void consent("accepted")}>Дать согласие</button>}{state.mine==="accepted"&&<button type="button" className={s.secondary} disabled={busy} onClick={()=>void consent("pending")}>Приостановить</button>}<button type="button" className={s.secondary} disabled={busy} onClick={()=>void consent("blocked")}>Заблокировать переписку</button></>}</div>
    <p className={s.subtle}>Новые сообщения разрешены только при согласии обоих участников.</p>
    <label className={c.autoRefresh}><input type="checkbox" checked={autoRefresh} onChange={e=>setAutoRefresh(e.target.checked)}/><span>Автообновление переписки<small>Раз в 30 секунд в открытом диалоге, только пока вкладка видима.</small></span></label>
    {refreshNote&&<p role="status" className={s.notice}>{refreshNote}</p>}
    <div className={s.actions}><a className={s.link} href="/contact#tech-support">Сообщить о проблеме</a><button type="button" className={s.secondary} disabled={busy} onClick={()=>void loadMessages()}>Обновить сообщения</button></div>
    {messageState==="loading"?<p role="status">Загружаю сообщения…</p>:messageState==="error"?<p role="alert">Сообщения недоступны. Попробуй обновить.</p>:<div className={c.timeline}>{older&&<button className={s.secondary} type="button" disabled={busy} onClick={()=>setMessagePage(p=>p+1)}>Более ранние сообщения</button>}{messages.length===0&&<p>Сообщений пока нет.</p>}{messages.map(m=><article key={m.id} data-own={m.sender_id===userId}><small>{m.sender_id===userId?"Ты":people[state.peerId]?.display_name??"Участник"} · {date(m.created_at)}</small><p>{m.body}</p></article>)}{messagePage>0&&<button className={s.secondary} type="button" disabled={busy} onClick={()=>setMessagePage(p=>p-1)}>Более новые сообщения</button>}</div>}
    {state.canSend&&<form className={s.form} onSubmit={e=>{e.preventDefault();void send()}}><label>Сообщение<textarea value={draft} maxLength={4000} onChange={e=>setDraft(e.target.value)} placeholder="Напиши с уважением…" required/><small>{Array.from(draft.trim()).length}/2000</small></label><button className={s.button} disabled={busy||!validChatDraft(draft)} type="submit">Отправить</button></form>}
   </section>}
  </div>}
 </div>
}
