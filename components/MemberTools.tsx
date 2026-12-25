"use client"
import {useEffect,useRef,useState} from "react"
import {memberClient} from "@/lib/member-client"
import {collectRows,exportAccount} from "./member-tools.mjs"
import s from "./MemberSpace.module.css"
import t from "./MemberTools.module.css"

async function verifiedUser(userId:string){
 const {data:{user},error}=await memberClient().auth.getUser()
 if(error||user?.id!==userId)throw new Error("session_changed")
 return user
}

export function MemberData({userId}:{userId:string}){
 const [includeEmail,setEmail]=useState(false),[includeJournal,setJournal]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState("")
 const alive=useRef(false)
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[])
 async function download(){
  setBusy(true);setStatus("Подготавливаю файл…")
  try{
   const user=await verifiedUser(userId)
   const result=await exportAccount({userId,email:user.email,includeEmail,includeJournal,fetchPage:async(section,start,end)=>{
    if(!alive.current)throw new Error("cancelled")
    const ownerColumn=section.ownerColumn??"user_id"
    const {data,error}=await memberClient().from(section.table).select([ownerColumn,...section.fields].join(",")).eq(ownerColumn,userId).order(section.order,{ascending:true}).range(start,end)
    if(error)throw new Error("read_failed")
    return (data??[]) as unknown as Record<string,unknown>[]
   }})
   await verifiedUser(userId)
   if(!alive.current)return
   const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:"application/json"}))
   const a=document.createElement("a");a.href=url;a.download="christ-in-you-my-data-"+new Date().toISOString().slice(0,10)+".json"
   document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),2000)
   setStatus("Файл подготовлен. Проверь загрузки браузера и сохрани его в безопасном месте.")
  }catch(error){if(alive.current)setStatus(error instanceof Error&&error.message==="export_limit"?"Слишком много записей для одного файла. Экспорт не завершён: обратись в поддержку.":"Не удалось создать файл. Убедись, что ты ещё в аккаунте, и попробуй позже. Частичный файл не скачан.")}
  finally{if(alive.current)setBusy(false)}
 }
 return <div className={t.stack}>
  <section className={s.panel}><div className={t.heading}><span aria-hidden="true">↓</span><div><h2>Мои данные</h2><p>Забери копию своей активности из аккаунта в формате JSON.</p></div></div>
   <div className={t.tiles}>{["Профиль","Публикации и комментарии","Избранное","Мои отметки и подписки","Учебный прогресс","Мои отправленные сообщения и настройки переписки"].map(label=><div key={label}><span aria-hidden="true">✓</span> {label}</div>)}</div>
   <div className={t.options}><label><input type="checkbox" checked={includeEmail} disabled={busy} onChange={e=>setEmail(e.target.checked)}/> Добавить мой email в файл</label><label><input type="checkbox" checked={includeJournal} disabled={busy} onChange={e=>setJournal(e.target.checked)}/> Добавить зашифрованную копию дневника</label></div>
   <p className={s.subtle}>Дневник остаётся зашифрованным. Ключевая фраза, пароль и ключи входа не выгружаются. Для чтения дневника по-прежнему используй его раздел.</p>
   <div className={s.notice}>Файл может содержать твои непубличные публикации и личные сведения. Скачивай только на доверенном устройстве и не отправляй посторонним.</div>
   <button type="button" className={s.button} disabled={busy} onClick={()=>void download()}>{busy?"Подготовка…":"Скачать мои данные ↓"}</button>
   {status&&<p role="status" className={s.notice}>{status}</p>}
   <p className={s.subtle}>Это копия данных перечисленных разделов, а не полный архив всех обращений к сайту. Локальные записи, анонимные обращения и обращения в поддержку отдельно; изменения во время скачивания могут не попасть в файл.</p>
  </section>
  <section className={s.panel}><h2>Управление аккаунтом</h2><div className={t.links}><a className={s.secondary} href="/account?view=profile">Видимость профиля →</a><a className={s.secondary} href="/account?view=journal">Закрытый дневник →</a><a className={s.secondary} href="/account?view=subscriptions">Управлять подписками →</a><a className={s.secondary} href="/account?view=privacy">Конфиденциальность →</a></div><p>Нужна более полная копия, исправление или удаление данных? <a className={s.link} href="/contact">Обратись в поддержку</a>. Не отправляй пароль и ключевую фразу.</p></section>
 </div>
}
type Person={user_id:string;username:string;display_name:string;avatar:number}
export function MemberSubscriptions({userId}:{userId:string}){
 const [ids,setIds]=useState<string[]>([]),[people,setPeople]=useState<Record<string,Person>>({}),[loading,setLoading]=useState(true),[failure,setFailure]=useState(false),[busy,setBusy]=useState(""),[status,setStatus]=useState(""),[retry,setRetry]=useState(0)
 const alive=useRef(false)
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[])
 useEffect(()=>{
  let active=true;setLoading(true);setFailure(false);setStatus("")
  void (async()=>{try{
   await verifiedUser(userId)
   const c=memberClient()
   const rows=await collectRows(async(start,end)=>{
    const {data,error}=await c.from("member_follows").select("target_id").eq("user_id",userId).order("target_id",{ascending:true}).range(start,end)
    if(error)throw error
    return data??[]
   },{maxRows:1000})
   const targets=rows.map(r=>r.target_id as string),found:Record<string,Person>={}
   for(let i=0;i<targets.length;i+=50){
    if(!active)return
    const {data,error}=await c.from("member_profiles").select("user_id,username,display_name,avatar").eq("is_public",true).in("user_id",targets.slice(i,i+50))
    if(error)throw error
    for(const person of data??[])found[person.user_id]=person as Person
   }
   await verifiedUser(userId)
   if(active){setIds(targets);setPeople(found)}
  }catch{if(active)setFailure(true)}finally{if(active)setLoading(false)}})()
  return()=>{active=false}
 },[userId,retry])
 async function remove(id:string){
  if(busy||!window.confirm("Отписаться от этого участника?"))return
  setBusy(id);setStatus("")
  try{
   await verifiedUser(userId)
   const {data,error}=await memberClient().from("member_follows").delete().eq("user_id",userId).eq("target_id",id).select("target_id").maybeSingle()
   if(error||!data)throw new Error("delete_failed")
   if(alive.current){setIds(prev=>prev.filter(x=>x!==id));setStatus("Подписка удалена.")}
  }catch{if(alive.current)setStatus("Не удалось удалить подписку. Обнови список и попробуй снова.")}
  finally{if(alive.current)setBusy("")}
 }
 return <section className={s.panel}><div className={t.heading}><span aria-hidden="true">◎</span><div><h2>Управление подписками</h2><p>Только ты видишь свой список подписок в интерфейсе сайта.</p></div></div>
  <div className={s.actions}><a className={s.button} href="/account?view=following">Лента подписок →</a><a className={s.secondary} href="/account?view=people">Найти участников</a></div>
  {loading?<p role="status">Загружаю подписки…</p>:failure?<div className={s.notice}><p>Не удалось загрузить список. Попробуй ещё раз.</p><button type="button" className={s.secondary} onClick={()=>setRetry(x=>x+1)}>Повторить</button></div>:<><h3>Подписки ({ids.length})</h3>{!ids.length?<p>Пока нет подписок. Найди участников, чьи истории хочешь читать.</p>:<ul className={t.people}>{ids.map(id=>{const p=people[id];return <li key={id}><div className={t.person}>{p?<><img src={"/img/daniil-white-"+([0,1,2].includes(p.avatar)?p.avatar:1)+".webp"} alt="" width="44" height="44"/><div><a className={s.link} href={"/account?member="+encodeURIComponent(p.username)}>{p.display_name}</a><small>@{p.username}</small></div></>:<div><strong>Закрытый или недоступный профиль</strong><small>Публичные данные недоступны.</small></div>}</div><button type="button" className={s.secondary} disabled={!!busy} onClick={()=>void remove(id)}>{busy===id?"Удаляю…":"Отписаться"}</button></li>})}</ul>}</>}
  {status&&<p role="status" className={s.notice}>{status}</p>}
 </section>
}
