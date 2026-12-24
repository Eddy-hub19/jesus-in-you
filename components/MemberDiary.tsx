"use client"
import {useEffect,useRef,useState} from "react"
import type {FormEvent} from "react"
import {memberClient} from "@/lib/member-client"
import {deriveVaultKey,newVaultSalt,encryptDiary,decryptDiary,localDiary} from "@/lib/member-vault"
import type {DiaryEntry,EncryptedVault} from "@/lib/member-vault"
import s from "./MemberSpace.module.css"
const blank=():DiaryEntry=>({id:"",kind:"reflection",date:new Date().toLocaleDateString("sv-SE"),title:"",scripture:"",text:"",answered:false,response:""})
export default function MemberDiary({userId}:{userId:string}){
 const [vault,setVault]=useState<EncryptedVault|null>(null),[loaded,setLoaded]=useState(false),[phrase,setPhrase]=useState(""),[confirmation,setConfirmation]=useState(""),[entries,setEntries]=useState<DiaryEntry[]>([]),[unlocked,setUnlocked]=useState(false),[draft,setDraft]=useState(blank),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[query,setQuery]=useState("")
 const key=useRef<CryptoKey|null>(null),alive=useRef(true)
 useEffect(()=>{alive.current=true;const c=memberClient();void c.from("member_journal_vault").select("salt,iv,ciphertext,version,revision").eq("user_id",userId).maybeSingle().then(({data,error})=>{if(!alive.current)return;if(error){setStatus("Не удалось загрузить зашифрованный дневник. Обнови страницу.");return}setVault(data as EncryptedVault|null);setLoaded(true)});return()=>{alive.current=false;key.current=null}},[userId])
 function lock(){key.current=null;setUnlocked(false);setEntries([]);setDraft(blank());setPhrase("");setConfirmation("");setQuery("");setStatus("Дневник закрыт.")}
 async function unlock(e:FormEvent){e.preventDefault();if(!loaded||busy)return;setBusy(true);setStatus("");try{
   if(!vault&&phrase!==confirmation)throw new Error("Ключевые фразы не совпадают.")
   const salt=vault?.salt??newVaultSalt(),k=await deriveVaultKey(phrase,salt)
   if(!alive.current)return
   if(vault){const data=await decryptDiary(vault,k,userId);if(!alive.current)return;setEntries(data)}
   else {const initial=await encryptDiary([],k,salt,1,userId);const {error}=await memberClient().from("member_journal_vault").insert(initial);if(error)throw new Error("Не удалось создать дневник. Возможно, он уже создан на другом устройстве; обнови страницу.");if(!alive.current)return;setVault(initial);setEntries([])}
   key.current=k;setUnlocked(true);setPhrase("");setConfirmation("")
 }catch(err){setStatus(vault?"Не удалось открыть дневник. Проверь ключевую фразу.":err instanceof Error?err.message:"Не удалось создать дневник.")}finally{if(alive.current)setBusy(false)}}
 async function persist(next:DiaryEntry[]){
   if(!key.current||!vault||busy)return false
   setBusy(true);setStatus("")
   try{
    const updated=await encryptDiary(next,key.current,vault.salt,vault.revision+1,userId)
    const {data,error}=await memberClient().from("member_journal_vault").update(updated).eq("user_id",userId).eq("revision",vault.revision).select("revision").maybeSingle()
    if(error||!data)throw new Error("Запись не сохранена: возможно, дневник изменён на другом устройстве. Скопируй несохранённый текст в безопасное место, затем обнови страницу.")
    if(!alive.current)return false
    setVault(updated);setEntries(next);setStatus("Сохранено в зашифрованном дневнике.");return true
   }catch(e){setStatus(e instanceof Error?e.message:"Не удалось сохранить.");return false}finally{if(alive.current)setBusy(false)}
 }
 async function save(e:FormEvent){e.preventDefault();if(!draft.title.trim()||!draft.text.trim()||!draft.date)return;const value={...draft,id:draft.id||crypto.randomUUID(),title:draft.title.trim(),text:draft.text.trim()};if(await persist([value,...entries.filter(x=>x.id!==value.id)]))setDraft(blank())}
 async function importLocal(){const source=localDiary();if(!source.length){setStatus("В этом браузере нет локальных записей.");return}if(!confirm("Скопировать личные записи с ЭТОГО устройства в свой зашифрованный аккаунт? Убедись, что записи принадлежат тебе. Локальные записи сохранятся."))return;const ids=new Set(entries.map(e=>e.id));await persist([...entries,...source.filter(x=>!ids.has(x.id))])}
 function backup(){if(!vault)return;const url=URL.createObjectURL(new Blob([JSON.stringify({format:"christ-in-you-diary-v1",...vault})],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="christ-in-you-encrypted-diary.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 return <section className={s.panel}><h2>Мой закрытый дневник</h2><p>Записи шифруются на твоём устройстве. Ключевая фраза не отправляется на сервер. Избранное и публикации не связаны с содержимым дневника.</p>
 <div className={s.notice}><strong>Сохрани ключевую фразу в надёжном месте.</strong> Если потерять её, восстановить текст дневника невозможно, даже через администратора. Общий компьютер: закрывай дневник перед уходом.</div>
 <p><a className={s.link} href="/journal">Открыть прежний локальный дневник →</a></p>
 {!loaded?<p role="status">{status||"Загрузка…"}</p>:!unlocked?<form className={s.form} onSubmit={unlock}><label>{vault?"Ключевая фраза":"Придумай отдельную длинную ключевую фразу"}<input type="password" autoComplete="off" minLength={12} maxLength={256} required value={phrase} onChange={e=>setPhrase(e.target.value)}/></label>
 {!vault&&<><label>Повтори фразу<input type="password" autoComplete="off" minLength={12} maxLength={256} required value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></label><small>Не используй пароль от аккаунта. Лучше несколько случайных слов.</small></>}
 <button type="submit" className={s.button} disabled={busy}>{vault?"Открыть дневник":"Создать зашифрованный дневник"}</button></form>:<>
 <div className={s.actions}><button type="button" className={s.secondary} onClick={lock} disabled={busy}>Закрыть дневник</button><button type="button" className={s.secondary} onClick={importLocal} disabled={busy}>Импортировать с устройства</button><button type="button" className={s.secondary} onClick={backup} disabled={busy}>Скачать зашифрованную копию</button></div>
 <form onSubmit={save} className={s.form} style={{marginTop:18}}><h3>{draft.id?"Редактирование":"Новая запись"}</h3>
 <label>Вид<select value={draft.kind} onChange={e=>setDraft({...draft,kind:e.target.value as DiaryEntry["kind"]})}><option value="reflection">Духовное размышление</option><option value="prayer">Молитва</option></select></label>
 <div className={s.grid}><label>Дата<input type="date" required value={draft.date} onChange={e=>setDraft({...draft,date:e.target.value})}/></label><label>Место Писания<input maxLength={200} value={draft.scripture} onChange={e=>setDraft({...draft,scripture:e.target.value})}/></label></div>
 <label>Заголовок<input required maxLength={150} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label>Мои мысли или молитва<textarea required maxLength={20000} value={draft.text} onChange={e=>setDraft({...draft,text:e.target.value})}/></label>
 {draft.kind==="prayer"&&<><label className={s.check}><input type="checkbox" checked={draft.answered} onChange={e=>setDraft({...draft,answered:e.target.checked})}/> Получен ответ</label><label>Ответ и благодарность<textarea maxLength={10000} value={draft.response} onChange={e=>setDraft({...draft,response:e.target.value})}/></label></>}
 <div className={s.actions}><button className={s.button} disabled={busy} type="submit">Сохранить лично</button>{draft.id&&<button className={s.secondary} type="button" onClick={()=>setDraft(blank())}>Отменить</button>}</div></form>
 <div className={s.form}><label>Поиск в моих записях<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
 <div className={s.entries}>{entries.filter(e=>[e.title,e.text,e.scripture,e.response].join(" ").toLowerCase().includes(query.toLowerCase())).map(e=><article className={s.entry} key={e.id}><small>{e.date} · {e.kind==="prayer"?(e.answered?"Молитва · есть ответ":"Молитва"):"Размышление"}</small><h3>{e.title}</h3><p>{e.scripture}</p><p>{e.text}</p>{e.response&&<p>{e.response}</p>}<div className={s.actions}><button className={s.secondary} disabled={busy} onClick={()=>setDraft(e)}>Редактировать</button><button className={s.secondary} disabled={busy} onClick={()=>{if(confirm("Удалить эту запись из зашифрованного дневника?"))void persist(entries.filter(x=>x.id!==e.id))}}>Удалить</button></div></article>)}</div>
 </>}<p role="status" className={s.subtle}>{status}</p></section>
}
