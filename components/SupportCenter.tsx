"use client"
import {useEffect,useRef,useState} from "react"
import {COMMUNITY_URL,COMMUNITY_PUBLISHABLE} from "@/lib/community-config"
import {SUPPORT_EMAIL,supportAnswers,supportReply,supportPage,type SupportAnswer} from "./support-answers.mjs"
import s from "./SupportCenter.module.css"
const categories=[['bug','Ошибка / баг'],['account','Вход и регистрация'],['media','Видео, аудио или материалы'],['accessibility','Отображение и доступность'],['idea','Предложение'],['other','Другое']]
export default function SupportCenter(){
 const [query,setQuery]=useState(''),[asked,setAsked]=useState(false),[answer,setAnswer]=useState<SupportAnswer|null>(null)
 const [category,setCategory]=useState('bug'),[email,setEmail]=useState(''),[subject,setSubject]=useState(''),[message,setMessage]=useState(''),[page,setPage]=useState(''),[status,setStatus]=useState<'idle'|'sending'|'sent'|'error'>('idle'),[consent,setConsent]=useState(false)
 const [trap,setTrap]=useState('');const [copied,setCopied]=useState(false);const formRef=useRef<HTMLFormElement>(null);const start=useRef(0)
 useEffect(()=>{start.current=Date.now()},[])
 function ask(value:string){if(!value.trim())return;setQuery(value);setAsked(true);setAnswer(supportReply(value));if(!subject.trim())setSubject(value.slice(0,120))}
 function useForm(){formRef.current?.scrollIntoView({block:'start'});formRef.current?.querySelector<HTMLInputElement>('input[name=email]')?.focus({preventScroll:true})}
 async function send(e:React.FormEvent<HTMLFormElement>){e.preventDefault();if(status==='sending'||!consent||trap||Date.now()-start.current<1500)return;setStatus('sending')
   try{const response=await fetch(COMMUNITY_URL+'/rest/v1/site_support_requests',{method:'POST',headers:{apikey:COMMUNITY_PUBLISHABLE,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({reply_email:email.trim(),category,subject:subject.trim(),message:message.trim(),page_path:supportPage(page)||null}),signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error('not sent');setStatus('sent');setEmail('');setSubject('');setMessage('');setPage('');setConsent(false)}catch{setStatus('error')}
 }
 const emailDraft='mailto:'+SUPPORT_EMAIL+'?subject='+encodeURIComponent(subject.trim()||'Техподдержка · Христос в тебе')+'&body='+encodeURIComponent([message.trim(),supportPage(page)&&'Страница: '+supportPage(page)].filter(Boolean).join('\n\n'))
 return <section id="tech-support" className={s.root} aria-labelledby="support-title">
 <header className={s.hero}><img src="/img/daniil-white-1.webp" width="124" height="124" alt=""/><div><p className={s.kicker}>Помощь посетителям</p><h2 id="support-title">Техподдержка</h2><p>Помогу разобраться с сайтом. Если подсказка не решит вопрос, отправь личное обращение Даниилу.</p></div></header>
 <div className={s.grid}><div className={s.card}><h3>Спроси помощника Даниила</h3><p className={s.muted}>Автоматические подсказки из базы инструкций сайта. Это не живой чат и не генеративный ИИ.</p>
 <form className={s.ask} onSubmit={e=>{e.preventDefault();ask(query)}}><label htmlFor="support-query">Что случилось или что нужно найти?</label><div><input id="support-query" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Например: не пришло письмо" maxLength={200} required/><button className={s.primary} type="submit">Спросить</button></div></form>
 <div className={s.quick}>{supportAnswers.filter(a=>['signup','password','username','school','media','bug'].includes(a.id)).map(a=><button type="button" onClick={()=>ask(a.question)} key={a.id}>{a.question}</button>)}</div>
 {asked&&<div className={s.answer} role="status"><strong>{answer?.title||'Давай уточним вопрос лично'}</strong><p>{answer?.text||'В моих инструкциях пока нет точного ответа. Опиши проблему, и Даниил сможет разобраться.'}</p>{answer&&<a href={answer.href} onClick={answer.href.includes('#tech-support')?e=>{e.preventDefault();useForm()}:undefined}>{answer.label} →</a>}<button type="button" onClick={useForm}>Не помогло — написать человеку →</button></div>}
 </div><div className={s.card}><h3>Связаться с Даниилом лично</h3><p>Почта служения и техподдержки:</p><a className={s.email} href={'mailto:'+SUPPORT_EMAIL}>{SUPPORT_EMAIL}</a><button type="button" className={s.copy} onClick={async()=>{try{await navigator.clipboard.writeText(SUPPORT_EMAIL);setCopied(true)}catch{setCopied(false)}}}>{copied?'Адрес скопирован':'Копировать email'}</button><p className={s.muted}>Можно написать напрямую или отправить обращение ниже. Ответ будет на указанный тобой email.</p><a href="https://t.me/daniilbielikov" target="_blank" rel="noopener noreferrer" className={s.secondary}>Написать в Telegram ↗</a></div></div>
 <form ref={formRef} className={s.ticket} id="support-request" onSubmit={send}><h3>Оставить приватное обращение</h3><p>Регистрация не нужна. Расскажи, что не работает, или предложи улучшение. Не присылай пароли, коды подтверждения и данные дневника.</p>
 {status==='sent'?<div className={s.success} role="status"><strong>Обращение принято.</strong><p>Оно сохранено в закрытой очереди техподдержки. Даниил сможет ответить на почту, которую ты указал.</p><button className={s.secondary} type="button" onClick={()=>{setStatus('idle');start.current=Date.now()}}>Новое обращение</button></div>:<>
 <div className={s.fields}><label>Email для ответа<input name="email" type="email" required maxLength={254} autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Категория<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label></div>
 <label>Тема<input required minLength={3} maxLength={120} value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Кратко опиши вопрос"/></label>
 <label>Страница (необязательно)<input value={page} maxLength={200} onChange={e=>setPage(e.target.value)} placeholder="Например, /blog или /account"/><small>Не вставляй ссылки с секретными кодами или параметрами входа.</small></label>
 <label>Описание<textarea required minLength={10} maxLength={2500} rows={5} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Что ты делал, что ожидал и что произошло? Укажи устройство и браузер, если знаешь."/></label>
 <div className={s.trap} aria-hidden="true"><label>Оставьте поле пустым<input tabIndex={-1} autoComplete="off" value={trap} onChange={e=>setTrap(e.target.value)}/></label></div>
 <label className={s.consent}><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/><span>Согласен передать мой email и текст обращения Даниилу для решения вопроса. Они не будут опубликованы на сайте.</span></label>
 <div className={s.actions}><button type="submit" className={s.primary} disabled={status==='sending'||!consent}>{status==='sending'?'Отправляем…':'Отправить обращение'}</button><a href={emailDraft} className={s.secondary}>Отправить через почту ↗</a></div>
 {status==='error'&&<p role="alert" className={s.error}>Не удалось сохранить обращение. Возможно, превышен лимит обращений или нет связи. Текст остался в форме — попробуй отправить через почту.</p>}
 </>}
 </form></section>
}
