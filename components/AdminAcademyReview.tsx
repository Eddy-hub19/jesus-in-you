"use client"

import {useEffect,useMemo,useRef,useState,type ChangeEvent,type FormEvent} from "react"
import {approvedCatalogue,makeReview,readReviews,reviewJSON,REVIEW_KEY,type Course,type Lesson,type ReviewStatus,type Reviews} from "./academy-review.mjs"
import {parseReference,bibleHref} from "./bible-navigation.mjs"
import s from "./AdminAcademyReview.module.css"

const labels:Record<ReviewStatus,string>={draft:"Черновик",review:"На проверке",approved:"Утверждено"}
const text=(v:unknown)=>typeof v==="string"?v:""
function download(name:string,data:string){
 const url=URL.createObjectURL(new Blob([data],{type:"application/json"})),a=document.createElement("a")
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function LessonEditor({original,record,onSave,onDirty}:{original:Lesson;record:Reviews[string]|undefined;onSave:(id:string,data:Reviews[string])=>boolean;onDirty:(value:boolean)=>void}){
 const value=record?.lesson??original
 const [title,setTitle]=useState(value.title),[body,setBody]=useState(value.body.join("\n\n"))
 const [refs,setRefs]=useState(value.referenceLabels.join("\n")),[practice,setPractice]=useState(value.practice)
 const [reflection,setReflection]=useState(value.reflection),[prayer,setPrayer]=useState(value.prayer)
 const [question,setQuestion]=useState(text(value.q[0])),[answers,setAnswers]=useState(Array.isArray(value.q[1])?[...value.q[1]]:[]),[answer,setAnswer]=useState(Number(value.q[2]))
 const [explanation,setExplanation]=useState(text(value.q[3])),[note,setNote]=useState(record?.note??"")
 const [status,setStatus]=useState<ReviewStatus>(record?.status??"draft"),[checked,setChecked]=useState(record?.checked??false)
 const [dirty,setDirty]=useState(false),[message,setMessage]=useState("")
 function changeDirty(value:boolean){setDirty(value);onDirty(value)}
 function edited(){changeDirty(true);setChecked(false);if(status==="approved")setStatus("review");setMessage("")}
 function field(label:string,value:string,set:(v:string)=>void,max:number,rows=3){return <label>{label}<textarea value={value} required rows={rows} maxLength={max} onChange={e=>{set(e.target.value);edited()}}/></label>}
 function save(e:FormEvent){e.preventDefault()
  const row=makeReview({status,checked,note,lesson:{...original,title,body:body.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean),referenceLabels:refs.split("\n").map(x=>x.trim()).filter(Boolean),practice,reflection,prayer,q:[question,answers,answer,explanation]}},original)
  if(!row){setMessage("Проверь заполнение полей, ссылки на Писание и четыре разных ответа. Для утверждения отметь редакционную проверку.");return}
  if(onSave(original.id,row)){changeDirty(false);setMessage("Сохранено в этом браузере. Публичный урок не изменён.")}
  else setMessage("Не удалось сохранить в браузере. Изменения остались в форме; проверь доступность хранилища.")
 }
 return <form className={s.editor} onSubmit={save}>
  <div className={s.notice}><b>Опубликованный оригинал сохранён.</b> Отредактировать здесь можно копию. Ссылки на Писание и верный ответ входят в проверку.</div>
  <div className={s.fields}>
   <label>Название урока<input required maxLength={200} value={title} onChange={e=>{setTitle(e.target.value);edited()}}/></label>
   {field("Текст урока (абзацы через пустую строку)",body,setBody,60000,10)}
   {field("Ссылки на Писание (одна на строку, например Ин. 3:16)",refs,setRefs,2020,4)}
   <div className={s.links}>{refs.split("\n").map((r,i)=>{const p=parseReference(r);return p?<a key={i} href={bibleHref(p)} target="_blank" rel="noreferrer">{r} ↗</a>:null})}</div>
   {field("Практическое задание",practice,setPractice,4000)}
   {field("Вопрос для размышления",reflection,setReflection,4000)}
   {field("Молитва",prayer,setPrayer,4000)}
   {field("Проверочный вопрос",question,setQuestion,1000,2)}
   <fieldset><legend>Варианты ответа · отметь правильный</legend>{answers.map((a,i)=><div className={s.answer} key={i}><input type="radio" name={"answer-"+original.id} aria-label={"Верный ответ "+(i+1)} checked={answer===i} onChange={()=>{setAnswer(i);edited()}}/><input aria-label={"Вариант "+(i+1)} required maxLength={500} value={a} onChange={e=>{setAnswers(v=>v.map((x,j)=>i===j?e.target.value:x));edited()}}/></div>)}</fieldset>
   {field("Объяснение правильного ответа",explanation,setExplanation,4000)}
   <label>Редакционные заметки (не для публикации)<textarea value={note} maxLength={3000} rows={3} onChange={e=>{setNote(e.target.value);changeDirty(true);setMessage("")}}/></label>
   <label>Редакционный статус<select value={status} onChange={e=>{setStatus(e.target.value as ReviewStatus);changeDirty(true);setMessage("")}}>{Object.entries(labels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
   <label className={s.check}><input type="checkbox" checked={checked} onChange={e=>{setChecked(e.target.checked);if(!e.target.checked&&status==="approved")setStatus("review");changeDirty(true);setMessage("")}}/><span>Я сверил смысл урока с контекстом Писания, источниками и традиционным богословием; проверил вопрос, ответ и объяснение.</span></label>
  </div>
  <div className={s.actions}><button type="submit" className={s.primary}>Сохранить проверку</button><a href={"/academy?section=programs&lesson="+encodeURIComponent(original.id)} target="_blank" rel="noreferrer">Публичный урок ↗</a>{dirty&&<span className={s.warn}>Есть несохранённые изменения</span>}</div>
  <p role="status">{message}</p>
 </form>
}
export default function AdminAcademyReview({catalog,course}:{catalog:Course[];course?:string}){
 const [reviews,setReviews]=useState<Reviews>({}),[ready,setReady]=useState(false),[warning,setWarning]=useState("")
 const [selected,setSelected]=useState(course&&catalog.some(c=>c.id===course)?course:"all"),[filter,setFilter]=useState("all"),[query,setQuery]=useState(""),[active,setActive]=useState("")
 const [fileInfo,setFileInfo]=useState(""),[pending,setPending]=useState<Reviews|null>(null),[generation,setGeneration]=useState(0)
 const [dirty,setDirty]=useState(false),[recoveryRaw,setRecoveryRaw]=useState<string|null>(null)
 const fileRef=useRef<HTMLInputElement>(null)
 useEffect(()=>{let raw:string|null=null;try{raw=localStorage.getItem(REVIEW_KEY);if(raw){const result=readReviews(raw,catalog);setReviews(result.records);if(result.stale.length){setRecoveryRaw(raw);setWarning("Исходные материалы изменились: "+result.stale.length+" старых отметок не применены. Скачай исходную копию прежде, чем продолжить.")}}}catch{setRecoveryRaw(raw);setWarning("Не удалось прочитать редакционные записи. Если есть исходная копия, сохрани её перед продолжением.")}finally{setReady(true)}},[catalog])
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=""};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn)},[dirty])
 const flat=useMemo(()=>catalog.flatMap(c=>c.lessons.map(l=>({course:c,lesson:l}))),[catalog])
 const counts=flat.reduce((acc,{lesson})=>{acc[reviews[lesson.id]?.status??"unreviewed"]++;return acc},{unreviewed:0,draft:0,review:0,approved:0})
 const visible=flat.filter(({course,lesson})=>(selected==="all"||course.id===selected)&&(filter==="all"||(reviews[lesson.id]?.status??"unreviewed")===filter)&&(!query.trim()||[course.title,lesson.title,...lesson.referenceLabels].join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())))
 const current=flat.find(x=>x.lesson.id===active)
 function persist(next:Reviews){if(recoveryRaw!==null){setWarning("Сначала скачай исходную резервную копию.");return false}try{localStorage.setItem(REVIEW_KEY,reviewJSON(next));setReviews(next);setWarning("");return true}catch{return false}}
 function save(id:string,data:Reviews[string]){return persist({...reviews,[id]:data})}
 async function importFile(e:ChangeEvent<HTMLInputElement>){const f=e.target.files?.[0];e.target.value="";setPending(null);if(!f)return
  try{if(f.size>8_000_000)throw Error("Файл слишком большой.");const result=readReviews(await f.text(),catalog);setPending(result.records);setFileInfo("Подготовлено к импортированию: "+Object.keys(result.records).length+" записей. "+(result.stale.length?"Устаревшие записи пропущены: "+result.stale.length+". ":"")+"Существующие записи с тем же ID будут заменены только после подтверждения.")}
  catch(e){setFileInfo(e instanceof Error?e.message:"Не удалось открыть файл.")}
 }
 function applyImport(){if(!pending)return;if(dirty&&!window.confirm("Импорт закроет несохранённую форму урока. Продолжить?"))return;if(persist({...reviews,...pending})){setPending(null);setGeneration(n=>n+1);setActive("");setDirty(false);setFileInfo("Резервная копия импортирована.")}else setFileInfo("Не удалось сохранить импорт.")}
 return <section className={s.root}>
  <header className={s.hero}><p className={s.kicker}>Школа единения со Христом</p><h1>Редакция учебных материалов</h1><p>{catalog.length} программ · {flat.length} уроков. Проверяй, редактируй и готовь проверенную версию для публикации.</p></header>
  <div className={s.metrics}>{[["Не проверено",counts.unreviewed],["Черновики",counts.draft],["На проверке",counts.review],["Утверждено",counts.approved]].map(([label,count])=><div key={label}><strong>{count}</strong><span>{label}</span></div>)}</div>
  <p className={s.notice}>Редакционные записи хранятся <b>только в этом браузере</b>, не синхронизируются и не видны ученикам. Не вводи сюда личные данные. Экспортируй резервную копию. Утверждение не публикует урок автоматически и не гарантирует богословскую безошибочность.</p>
  {warning&&<p role="alert" className={s.warn}>{warning}</p>}{recoveryRaw!==null&&<div className={s.actions}><button type="button" onClick={()=>download("academy-review-original-backup.json",recoveryRaw)}>Скачать исходную копию</button><button type="button" onClick={()=>{if(window.confirm("Ты сохранил исходную копию? Устаревшие или повреждённые записи не будут включены в новые сохранения.")){setRecoveryRaw(null);setWarning("")}}}>Продолжить после резервного копирования</button></div>}
  <div className={s.toolbar}><label>Программа<select value={selected} onChange={e=>setSelected(e.target.value)}><option value="all">Все программы</option>{catalog.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label><label>Статус<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Все статусы</option><option value="unreviewed">Не проверено</option>{Object.entries(labels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label>Поиск урока<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Название или место Писания"/></label></div>
  <div className={s.actions}><button type="button" disabled={!ready} onClick={()=>download("academy-review-backup.json",reviewJSON(reviews))}>Скачать резервную копию</button><button type="button" disabled={!ready} onClick={()=>fileRef.current?.click()}>Импортировать копию</button><input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={importFile}/><button type="button" className={s.primary} disabled={!ready||counts.approved===0} onClick={()=>download("academy-catalog.json",JSON.stringify(approvedCatalogue(catalog,reviews)))}>Экспорт утверждённых уроков</button></div>
  <p className={s.hint}>Экспорт для публикации включает полный каталог, заменяя только утверждённые версии; заметки и черновики не попадут в него. Перед развёртыванием нужен обычный PR и проверка.</p>
  {fileInfo&&<p role="status">{fileInfo}</p>}{pending&&<div className={s.actions}><button onClick={applyImport}>Подтвердить импорт</button><button onClick={()=>{setPending(null);setFileInfo("Импорт отменён.")}}>Отмена</button></div>}
  {ready?<div className={s.workspace}><aside className={s.list} aria-label="Список уроков"><p className={s.hint}>Найдено: {visible.length}</p>{visible.map(({course,lesson})=><button type="button" key={lesson.id} aria-pressed={active===lesson.id} onClick={()=>{if(active!==lesson.id&&dirty&& !window.confirm("Перейти к другому уроку? Несохранённые изменения текущей формы могут быть потеряны."))return;if(active!==lesson.id)setDirty(false);setActive(lesson.id)}}><small>{course.title}</small><b>{lesson.title}</b><span>{reviews[lesson.id]?labels[reviews[lesson.id].status]:"Не проверено"}</span></button>)}</aside>
  <div className={s.main}>{current?<><h2>{current.lesson.title}</h2><LessonEditor key={generation+":"+current.lesson.id} original={current.lesson} record={reviews[current.lesson.id]} onSave={save} onDirty={setDirty}/></>:<div className={s.empty}><h2>Выбери урок</h2><p>Открой программу или найди материал по названию. Оригинальный текст остаётся доступен ученикам.</p></div>}</div></div>:<p role="status">Загружаем редакцию…</p>}
 </section>
}
