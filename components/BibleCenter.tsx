"use client"

import {useEffect,useMemo,useRef,useState,type FormEvent} from "react"
import {useSearchParams} from "next/navigation"
import BibleCompanion from "./BibleCompanion"
import {FavoriteVerseButton} from "./VerseFavorites"
import {CHAPTERS_KEY,parseReadChapters} from "./ecosystem.mjs"
import {BOOKS,CODES,PLACE_KEY,RECENT_KEY,READER_PREF_KEY,parseReference,validPlace,bibleHref,parseRecent,rememberPassage,bookProgress,parseReaderPrefs,type Place,type ReaderSize} from "./bible-navigation.mjs"
import s from "./StudySpace.module.css"
import {cleanPassageRanges,sharedPassageRange,shiftPassageWindow,collectSavedRanges,filterSavedPassages,formatSavedPassage,SAVED_RANGES_EVENT,PASSAGE_RANGES_PREFIX,type SavedPassage,type PassageRange} from "./living-tools.mjs"
import {RUSSIAN_EDITIONS,translationOf,editionInfo,TRANSLATION_KEY,passageHref,referenceFor,type Translation} from "./bible-editions.mjs"

const EDITIONS=[["web","English · World English Bible"],["asv","English · ASV 1901"],["riveduta","Italiano · Riveduta Luzzi 1924"],["rv1909","Español · Reina-Valera 1909"],["leningrad","עברית · Ленинградский кодекс (ВЗ)"]]
type Verse=Place&{reference:string;text:string}
const defaultPlace:Place={book:43,chapter:1,verse:1}
const matchesChapter=(a:Place,b:Place)=>a.book===b.book&&a.chapter===b.chapter
const passageLabel=(p:Place)=>BOOKS[p.book-1]+" "+p.chapter+":"+p.verse

function ChapterNotes({chapterKey}:{chapterKey:string}){
 const storageKey="christinyou:chapter-note:v1:"+chapterKey
 const [note,setNote]=useState("")
 const [status,setStatus]=useState("")
 const [available,setAvailable]=useState(false)
 const [autoDraft,setAutoDraft]=useState(false)
 const draftKey=storageKey+":draft"
 useEffect(()=>{try{const draft=localStorage.getItem(draftKey);setNote((draft??localStorage.getItem(storageKey)??"").slice(0,2000));setAutoDraft(draft!==null);setAvailable(true);if(draft!==null)setStatus("Черновик восстановлен.")}catch{setStatus("Хранилище браузера недоступно.")}},[storageKey,draftKey])
 function writeDraft(value:string){try{localStorage.setItem(draftKey,value);return true}catch{setStatus("Не удалось записать черновик.");return false}}
 function toggleDraft(enabled:boolean){if(enabled){setAutoDraft(writeDraft(note))}else{try{localStorage.removeItem(draftKey);setAutoDraft(false);setStatus("Автосохранение выключено; сохранённая заметка не изменена.")}catch{setStatus("Не удалось удалить черновик.")}}}
 const templates=[{label:"Контекст",text:"Контекст: кто говорит, кому и почему?\nНаблюдения из текста: \nВопросы для изучения: "},{label:"Христос и Евангелие",text:"Что текст открывает о Боге?\nКак он связан с Евангелием?\nЧто следует проверить в контексте? "},{label:"Практика и молитва",text:"Главная мысль: \nКак применить в жизни? \nМоя молитва: "}]
 function insertTemplate(text:string){const next=note.trim()?note+"\n\n"+text:text;if(next.length>2000){setStatus("Недостаточно места для шаблона. Сократи заметку или скачай её.");return}setNote(next);setStatus("Шаблон добавлен. Заполни его своими мыслями.");if(autoDraft)writeDraft(next)}
 function downloadNote(){const url=URL.createObjectURL(new Blob(["Заметка к главе "+(BOOKS[Number(chapterKey.split(":")[0])-1]||"")+" "+chapterKey.split(":")[1]+"\n\n"+note],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="bible-note-"+chapterKey.replace(/[^a-zA-Z0-9_-]/g,"-")+".txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}

 function saveNote(){try{if(note.trim())localStorage.setItem(storageKey,note);else localStorage.removeItem(storageKey);if(autoDraft)localStorage.setItem(draftKey,note);else localStorage.removeItem(draftKey);setStatus(note.trim()?"Заметка сохранена на устройстве.":"Пустая заметка удалена с устройства.")}catch{setStatus("Не удалось сохранить заметку.")}}
 return <div style={{display:"grid",gap:8,marginTop:16,minWidth:0}}><div><strong>Шаблоны личного изучения</strong><p className={s.muted}>Добавь вопросы в заметку, не стирая уже написанное.</p><div className={s.actions} role="group" aria-label="Шаблоны библейского изучения">{templates.map(t=><button type="button" key={t.label} onClick={()=>insertTemplate(t.text)}>{t.label}</button>)}</div></div><label>Моя заметка к главе<textarea value={note} onChange={e=>{const value=e.target.value;setNote(value);setStatus("");if(autoDraft)writeDraft(value)}} maxLength={2000} rows={4} placeholder="Что я заметил в тексте?" style={{display:"block",boxSizing:"border-box",width:"100%",padding:10,marginTop:6,background:"var(--bg)",color:"var(--ink)",border:"1px solid var(--line)",borderRadius:10,font:"inherit",resize:"vertical"}}/></label><small className={s.muted}>{note.length}/2000 · Только этот браузер; на общем устройстве заметки могут видеть другие. Не записывай конфиденциальные данные.</small><label><input type="checkbox" checked={autoDraft} disabled={!available} onChange={e=>toggleDraft(e.target.checked)}/> Автосохранение черновика этой главы</label><button type="button" disabled={!note.trim()} onClick={downloadNote} style={{justifySelf:"start"}}>Скачать заметку (.txt)</button><button type="button" disabled={!available} onClick={saveNote} style={{justifySelf:"start"}}>Сохранить заметку</button><small role="status" aria-live="polite">{status}</small></div>
}

function PassageRecall({rows,label}:{rows:Verse[];label:string}){
 const [index,setIndex]=useState(0),[revealed,setRevealed]=useState(false),[finished,setFinished]=useState(false)
 const [again,setAgain]=useState<number[]>([])
 const [reviewRows,setReviewRows]=useState<Verse[]|null>(null)
 const queue=reviewRows??rows
 const verse=queue[index]
 function restart(onlyMissed=false){setReviewRows(onlyMissed?rows.filter(v=>again.includes(v.verse)):null);setIndex(0);setRevealed(false);setFinished(false);setAgain([])}
 function advance(repeat:boolean){if(!revealed||!verse)return;if(repeat)setAgain(prev=>[...prev,verse.verse]);if(index+1>=queue.length)setFinished(true);else setIndex(i=>i+1);setRevealed(false)}
 if(!verse)return null
 return <div data-ci-passage-recall="272" style={{display:"grid",gap:10,minWidth:0,padding:12,border:"1px solid var(--line)",borderRadius:12}}><strong>Запоминание отрывка</strong><progress max={queue.length} value={finished?queue.length:index} aria-label="Прогресс повторения"/>{finished?<><p>Повторение завершено. {again.length?"Стихи для дополнительного повторения: "+again.join(", "):"Ты отметил все стихи как вспомненные."}</p><small>Это твоя личная самооценка, без баллов.</small><button type="button" onClick={()=>restart()}>Повторить отрывок заново</button>{again.length>0&&<button type="button" onClick={()=>restart(true)}>Повторить только отмеченные стихи</button>}</>:<><p aria-live="polite">{label}:{verse.verse} · {index+1} из {queue.length}</p><p>{revealed?verse.text:"Вспомни текст стиха своими словами или дословно."}</p>{!revealed&&<button type="button" onClick={()=>setRevealed(true)}>Открыть текст стиха</button>}{revealed&&<div className={s.actions}><button type="button" onClick={()=>advance(false)}>Вспомнил</button><button type="button" onClick={()=>advance(true)}>Нужно повторить</button></div>}</>}</div>
}

function PassageHighlights({text,term}:{text:string;term:string}){
 if(!term)return <>{text}</>
 const escaped=Array.from(term).map(ch=>"\\^$.*+?()[]{}|".includes(ch)?"\\"+ch:ch).join("")
 const parts=text.split(new RegExp("("+escaped+")","giu"))
 return <>{parts.map((part,i)=>i%2?<mark key={i} style={{background:"var(--peach)",color:"var(--ink)",borderBottom:"2px solid var(--accent)"}}>{part}</mark>:part)}</>
}

function SavedPassageLibrary({translation}:{translation:Translation}){
 const [entries,setEntries]=useState<SavedPassage[]>([]),[ready,setReady]=useState(false),[error,setError]=useState(false),[book,setBook]=useState(0),[limit,setLimit]=useState(20),[rangeQuery,setRangeQuery]=useState(""),[exportStatus,setExportStatus]=useState("")
 useEffect(()=>{
  function refresh(){try{const records:[string,string|null][]=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith(PASSAGE_RANGES_PREFIX))records.push([key,localStorage.getItem(key)])}setEntries(collectSavedRanges(records));setReady(true);setError(false)}catch{setError(true)}}
  refresh();addEventListener(SAVED_RANGES_EVENT,refresh);addEventListener("storage",refresh)
  return ()=>{removeEventListener(SAVED_RANGES_EVENT,refresh);removeEventListener("storage",refresh)}
 },[])
 const [testament,setTestament]=useState<"all"|"old"|"new">("all")
 const books=[...new Set(filterSavedPassages(entries,0,"",testament).map(entry=>entry.book))]
 const filtered=filterSavedPassages(entries,book,rangeQuery,testament)
 const referenceLinks=()=>filtered.map(entry=>formatSavedPassage(entry)+" — "+new URL(passageHref({book:entry.book,chapter:entry.chapter,verse:entry.start},translation)+"&end="+entry.end,location.origin).href).join("\n")
 return <details data-ci-saved-passage-library="307" style={{border:"1px solid var(--line)",borderRadius:14,padding:12,margin:"10px 0",background:"var(--card)"}}><summary style={{cursor:"pointer",fontWeight:650}}>Моя библиотека отрывков · {entries.length}</summary><div style={{display:"grid",gap:8,marginTop:8}}>
  <small>Сохранённые номера стихов из всех глав в этом браузере. При открытии проверяется наличие стихов в выбранном переводе.</small>
  {error?<p role="status">Хранилище браузера недоступно.</p>:!ready?<p role="status">Загрузка…</p>:!entries.length?<p>Сохрани отрывок при изучении любой главы, чтобы он появился здесь.</p>:<><label>Завет <select data-ci-library-testament="322" value={testament} onChange={e=>{setTestament(e.target.value as "all"|"old"|"new");setBook(0);setLimit(20);setExportStatus("")}}><option value="all">Вся Библия</option><option value="old">Ветхий Завет</option><option value="new">Новый Завет</option></select></label><label>Книга <select value={book} onChange={e=>{setBook(Number(e.target.value));setLimit(20);setExportStatus("")}}><option value={0}>Все книги</option>{books.map(id=><option key={id} value={id}>{BOOKS[id-1]}</option>)}</select></label><label>Поиск по сохранённым ссылкам<input type="search" value={rangeQuery} maxLength={100} onChange={e=>{setRangeQuery(e.target.value);setLimit(20);setExportStatus("")}} placeholder="Например: Иоанна 1" style={{display:"block",width:"100%",boxSizing:"border-box",padding:8,borderRadius:8,border:"1px solid var(--line)",background:"var(--bg)",color:"var(--ink)"}}/></label>{(testament!=="all"||book!==0||rangeQuery)&&<button type="button" onClick={()=>{setTestament("all");setBook(0);setRangeQuery("");setLimit(20);setExportStatus("")}}>Сбросить фильтры библиотеки</button>}{!filtered.length&&<p>Нет подходящих сохранённых отрывков.</p>}<div className={s.actions}>{filtered.slice(0,limit).map(entry=><a key={[entry.book,entry.chapter,entry.start,entry.end].join(":")} href={passageHref({book:entry.book,chapter:entry.chapter,verse:entry.start},translation)+"&end="+entry.end}>{BOOKS[entry.book-1]} {entry.chapter}:{entry.start}{entry.end===entry.start?"":"–"+entry.end}</a>)}</div><small role="status">Показано {Math.min(limit,filtered.length)} из {filtered.length}</small><button type="button" data-ci-copy-library="317" disabled={!filtered.length} onClick={async()=>{try{await navigator.clipboard.writeText(filtered.map(formatSavedPassage).join("\n"));setExportStatus("Ссылки скопированы: "+filtered.length)}catch{setExportStatus("Копирование недоступно. Можно выделить ссылки вручную.")}}}>Копировать список ссылок ({filtered.length})</button><button type="button" data-ci-copy-library-links="332" disabled={!filtered.length} onClick={async()=>{try{await navigator.clipboard.writeText(referenceLinks());setExportStatus("Скопированы прямые ссылки: "+filtered.length)}catch{setExportStatus("Копирование недоступно. Можно скачать файл.")}}}>Копировать прямые ссылки ({filtered.length})</button><button type="button" data-ci-library-download="327" disabled={!filtered.length} onClick={()=>{const url=URL.createObjectURL(new Blob([referenceLinks()],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="bible-passages.txt";a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);setExportStatus("Подготовлен файл со ссылками: "+filtered.length)}}>Скачать ссылки (.txt)</button><small>В файл входят только ссылки на отрывки, без личных заметок и текста стихов.</small><small role="status">{exportStatus}</small>{filtered.length>limit&&<button type="button" onClick={()=>setLimit(n=>n+20)}>Показать ещё отрывки</button>}</>}
 </div></details>
}
function PassageStudy({verses,label,edition,chapterKey,translation,shared}:{verses:Verse[];label:string;edition:string;chapterKey:string;translation:Translation;shared:PassageRange|null}){
 const [start,setStart]=useState(shared?.start??verses[0]?.verse??1)
 const [end,setEnd]=useState(shared?.end??verses[Math.min(2,verses.length-1)]?.verse??start)
 const [studyOpen,setStudyOpen]=useState(!!shared)
 const studyRef=useRef<HTMLDetailsElement>(null)
 useEffect(()=>{if(shared){setStart(shared.start);setEnd(shared.end);setStudyOpen(true);requestAnimationFrame(()=>studyRef.current?.scrollIntoView({block:"start",behavior:"instant"}))}},[shared?.start,shared?.end])
 const [status,setStatus]=useState("")
 const first=Math.min(start,end),last=Math.max(start,end)
 const rows=verses.filter(v=>v.verse>=first&&v.verse<=last)
 const reference=label+":"+first+(last===first?"":"–"+last)
 const numbers=verses.map(v=>v.verse)
 const previousWindow=shiftPassageWindow(numbers,{start:first,end:last},-1),nextWindow=shiftPassageWindow(numbers,{start:first,end:last},1)
 function chooseWindow(range:PassageRange){setStart(range.start);setEnd(range.end);setMatchIndex(0);setStatus("");setRangeStatus("")}

 const [savedRanges,setSavedRanges]=useState<PassageRange[]>([])
 const [rangeReady,setRangeReady]=useState(false)
 const [rangeStatus,setRangeStatus]=useState("")
 const rangeKey=PASSAGE_RANGES_PREFIX+chapterKey
 useEffect(()=>{
  try{setSavedRanges(cleanPassageRanges(localStorage.getItem(rangeKey),verses.map(v=>v.verse)));setRangeReady(true)}
  catch{setRangeStatus("Хранилище браузера недоступно.")}
 },[rangeKey,verses])
 function writeRanges(next:PassageRange[]){
  try{const clean=cleanPassageRanges(JSON.stringify(next),verses.map(v=>v.verse));localStorage.setItem(rangeKey,JSON.stringify(clean));setSavedRanges(clean);window.dispatchEvent(new Event(SAVED_RANGES_EVENT));setRangeStatus("Список обновлён на этом устройстве.")}
  catch{setRangeStatus("Не удалось сохранить список.")}
 }
 const rangeSaved=savedRanges.some(r=>r.start===first&&r.end===last)
 const [term,setTerm]=useState("")
 const [matchIndex,setMatchIndex]=useState(0)
 const searchTerm=term.trim().toLocaleLowerCase()
 const matches=searchTerm?rows.filter(v=>v.text.toLocaleLowerCase().includes(searchTerm)):rows
 const focusedMatch=matches[Math.min(matchIndex,Math.max(0,matches.length-1))]
 const matchContainer=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const container=matchContainer.current
  if(!container||!searchTerm)return
  const match=container.querySelector<HTMLElement>('[aria-current="true"]')
  if(!match)return
  const parent=container.getBoundingClientRect(),child=match.getBoundingClientRect()
  if(child.top<parent.top||child.bottom>parent.bottom)container.scrollTop+=child.top-parent.top
 },[searchTerm,focusedMatch?.verse])
 const [context,setContext]=useState(false)
 const [practice,setPractice]=useState(false)
 const before=verses.filter(v=>v.verse<first).slice(-2),after=verses.filter(v=>v.verse>last).slice(0,2)
 const [includeText,setIncludeText]=useState(false)
 const [notes,setNotes]=useState<Record<string,string>>({})
 const note=notes[reference]||""
 const [workbook,setWorkbook]=useState<Record<string,Record<string,string>>>({})
 const fields=[{id:"context",label:"Контекст",prompt:"Кто говорит, кому и по какой причине?"},{id:"meaning",label:"Смысл",prompt:"Что утверждает сам текст о Боге и человеке?"},{id:"question",label:"Что проверить",prompt:"Какие вопросы остались? Какие места нужно сопоставить?"},{id:"practice",label:"Применение",prompt:"Как ответить верой, любовью и молитвой?"}]
 const answers=workbook[reference]||{}
 const filled=fields.filter(f=>answers[f.id]?.trim()).length
 const worksheet=()=>reference+" ("+edition+")\n\n"+(includeText?rows.map(v=>v.verse+". "+v.text).join("\n")+"\n\n":"")+fields.map(f=>f.label+": "+(answers[f.id]||"—")).join("\n\n")
 return <details ref={studyRef} open={studyOpen} onToggle={e=>setStudyOpen(e.currentTarget.open)} data-ci-passage-study="257" style={{border:"1px solid var(--line)",borderRadius:14,padding:12,margin:"8px 0",background:"var(--card)"}}><summary style={{cursor:"pointer",fontWeight:650}}>Изучить отрывок целиком</summary><div style={{display:"grid",gap:12,marginTop:12}}><div className={s.actions}><label>От стиха <select value={start} onChange={e=>{setStart(Number(e.target.value));setMatchIndex(0);setStatus("")}}>{verses.map(v=><option key={v.verse} value={v.verse}>{v.verse}</option>)}</select></label><label>До стиха <select value={end} onChange={e=>{setEnd(Number(e.target.value));setMatchIndex(0);setStatus("")}}>{verses.map(v=><option key={v.verse} value={v.verse}>{v.verse}</option>)}</select></label></div><div data-ci-range-window="302" className={s.actions} role="group" aria-label="Сдвинуть выбранный отрывок"><button type="button" disabled={!previousWindow} onClick={()=>previousWindow&&chooseWindow(previousWindow)}>← На стих назад</button><button type="button" disabled={!nextWindow} onClick={()=>nextWindow&&chooseWindow(nextWindow)}>На стих вперёд →</button><button type="button" disabled={rows.length===verses.length} onClick={()=>chooseWindow({start:verses[0].verse,end:verses[verses.length-1].verse})}>Вся глава</button></div><small>Сдвиг сохраняет число стихов, учитывая номера, доступные в переводе.</small><strong aria-live="polite">{reference} · стихов: {rows.length}</strong><small>{edition}</small><div data-ci-share-range="297" className={s.actions}><button type="button" onClick={async()=>{const [book,chapter]=chapterKey.split(":").map(Number);const href=passageHref({book,chapter,verse:first},translation)+"&end="+last;try{await navigator.clipboard.writeText(new URL(href,location.origin).href);setRangeStatus("Ссылка на отрывок скопирована.")}catch{setRangeStatus("Копирование недоступно. Открой ссылку и скопируй адрес.")}}}>Копировать ссылку на отрывок</button><a href={passageHref({book:Number(chapterKey.split(":")[0]),chapter:Number(chapterKey.split(":")[1]),verse:first},translation)+"&end="+last}>Открыть ссылку</a></div><small role="status">{rangeStatus}</small><details data-ci-saved-ranges="292"><summary>Мои отрывки этой главы · {savedRanges.length}</summary><div style={{display:"grid",gap:8,marginTop:8}}><button type="button" disabled={!rangeReady||rangeSaved||savedRanges.length>=12} onClick={()=>writeRanges([{start:first,end:last},...savedRanges])}>{rangeSaved?"Отрывок уже сохранён":"Запомнить выбранный отрывок"}</button>{savedRanges.map(r=><div key={r.start+":"+r.end} className={s.actions}><button type="button" aria-pressed={r.start===first&&r.end===last} onClick={()=>{setStart(r.start);setEnd(r.end);setMatchIndex(0);setStatus("");setRangeStatus("Открыт сохранённый диапазон.")}}>{label}:{r.start}{r.end===r.start?"":"–"+r.end}</button><button type="button" aria-label={"Убрать отрывок "+r.start+"–"+r.end} onClick={()=>writeRanges(savedRanges.filter(x=>x.start!==r.start||x.end!==r.end))}>Убрать</button></div>)}<small>Только номера стихов в этом браузере, без личных заметок. До 12 отрывков на главу.</small></div></details><label><input type="checkbox" checked={practice} onChange={e=>setPractice(e.target.checked)}/> Тренировка запоминания (скрыть текст отрывка)</label><label><input type="checkbox" checked={context} disabled={practice} onChange={e=>setContext(e.target.checked)}/> Показать по два соседних стиха</label>{practice?<PassageRecall key={reference} rows={rows} label={label}/>:<>{context&&<div data-ci-passage-context="262"><strong>Перед отрывком</strong>{before.length?before.map(v=><p key={v.verse}><small>{v.verse}.</small> {v.text}</p>):<p>Начало главы.</p>}</div>}<label>Найти слово или фразу в отрывке<input type="search" value={term} maxLength={100} onChange={e=>{setTerm(e.target.value);setMatchIndex(0)}} placeholder="Например: благодать" style={{display:"block",width:"100%",boxSizing:"border-box",padding:8,borderRadius:8,border:"1px solid var(--line)",background:"var(--bg)",color:"var(--ink)",font:"inherit"}}/></label>{searchTerm&&<><small role="status">Совпадения в стихах: {matches.length} из {rows.length}. Поиск по буквальному фрагменту, без анализа словоформ.</small>{matches.length>0&&<div className={s.actions} role="group" aria-label="Навигация по совпадениям" data-ci-passage-matches="287"><button type="button" disabled={matchIndex===0} onClick={()=>setMatchIndex(i=>Math.max(0,i-1))}>← Предыдущее</button><span role="status">Стих {focusedMatch?.verse} · {Math.min(matchIndex+1,matches.length)} из {matches.length}</span><button type="button" disabled={matchIndex>=matches.length-1} onClick={()=>setMatchIndex(i=>Math.min(matches.length-1,i+1))}>Следующее →</button></div>}<button type="button" onClick={()=>{setTerm("");setMatchIndex(0)}}>Показать весь отрывок</button></>}<div ref={matchContainer} style={{maxHeight:320,overflowY:"auto"}} tabIndex={0} aria-label="Текст выбранного отрывка">{matches.map(v=><p key={v.verse} aria-current={searchTerm&&focusedMatch?.verse===v.verse?"true":undefined} style={searchTerm&&focusedMatch?.verse===v.verse?{borderInlineStart:"3px solid var(--accent)",paddingInlineStart:8}:undefined}><small>{v.verse}.</small> <PassageHighlights text={v.text} term={term.trim()}/></p>)}</div>{context&&<div data-ci-passage-context="262"><strong>После отрывка</strong>{after.length?after.map(v=><p key={v.verse}><small>{v.verse}.</small> {v.text}</p>):<p>Конец главы.</p>}</div>}</>}<label>Моё наблюдение над {reference}<textarea value={note} maxLength={1000} rows={3} onChange={e=>setNotes(prev=>({...prev,[reference]:e.target.value}))} style={{display:"block",boxSizing:"border-box",width:"100%",padding:10,background:"var(--bg)",color:"var(--ink)",border:"1px solid var(--line)",borderRadius:10,font:"inherit"}} placeholder="Что говорит текст? Что нужно исследовать дальше?"/></label><small>Временная заметка, не отправляется на сервер и исчезает при уходе из главы.</small><button type="button" disabled={!note.trim()} onClick={async()=>{try{await navigator.clipboard.writeText(reference+" ("+edition+")\n"+note);setStatus("Наблюдение скопировано.")}catch{setStatus("Копирование недоступно. Выдели заметку вручную.")}}}>Копировать наблюдение</button><details data-ci-passage-workbook="267"><summary>Лаборатория изучения · {filled} из {fields.length}</summary><div style={{display:"grid",gap:10,marginTop:10}}>{fields.map(f=><label key={f.id}>{f.label}<textarea rows={2} maxLength={700} value={answers[f.id]||""} onChange={e=>{const value=e.target.value;setWorkbook(prev=>({...prev,[reference]:{...prev[reference],[f.id]:value}}));setStatus("")}} placeholder={f.prompt} style={{display:"block",width:"100%",boxSizing:"border-box",padding:8,borderRadius:8,border:"1px solid var(--line)",background:"var(--bg)",color:"var(--ink)",font:"inherit"}}/></label>)}<progress value={filled} max={fields.length} aria-label="Заполнено разделов лаборатории"/><small>Личные ответы остаются в памяти этой страницы. Скопируй или скачай их до смены главы либо режима чтения.</small><label><input type="checkbox" checked={includeText} onChange={e=>setIncludeText(e.target.checked)}/> Включить текст отрывка в экспорт исследования</label><button type="button" disabled={!filled} onClick={async()=>{try{await navigator.clipboard.writeText(worksheet());setStatus("Лаборатория скопирована.")}catch{setStatus("Копирование недоступно; можно скачать текст.")}}}>Копировать исследование</button><button type="button" disabled={!filled} onClick={()=>{const url=URL.createObjectURL(new Blob([worksheet()],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="bible-study.txt";a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000)}}>Скачать исследование (.txt)</button></div></details><p className={s.muted}>Прочитай стихи вместе. Какая мысль связывает их? Проверь, что сказано до и после отрывка.</p><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(reference+" ("+edition+")\n"+rows.map(v=>v.verse+". "+v.text).join("\n"));setStatus("Отрывок скопирован.")}catch{setStatus("Копирование недоступно. Можно выделить текст вручную.")}}}>Копировать отрывок</button><small role="status">{status}</small></div></details>
}

export default function BibleCenter({userId}:{userId?:string}){
 const params=useSearchParams()
 const [place,setPlace]=useState<Place>(defaultPlace),[ready,setReady]=useState(false),[verses,setVerses]=useState<Verse[]>([]),[chapters,setChapters]=useState<number[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[retry,setRetry]=useState(0)
 const [translation,setTranslation]=useState<Translation>("synodal"),[loadedTranslation,setLoadedTranslation]=useState<Translation|null>(null)
 const info=editionInfo(translation),alternate=translation==="rob"?"synodal":"rob"
 const [compareRussian,setCompareRussian]=useState(false),[alternateRows,setAlternateRows]=useState<Verse[]>([]),[alternateStatus,setAlternateStatus]=useState("")
 const [edition,setEdition]=useState("web"),[size,setSize]=useState<ReaderSize>("normal"),[message,setMessage]=useState(""),[saving,setSaving]=useState(false),[focus,setFocus]=useState(false)
 const [read,setRead]=useState<string[]>([]),[recent,setRecent]=useState<Place[]>([]),[storageReady,setStorageReady]=useState(false),[readStorage,setReadStorage]=useState(false),[jump,setJump]=useState(""),[jumpError,setJumpError]=useState("")
 const [chapterQuery,setChapterQuery]=useState("")
 const [showRecent,setShowRecent]=useState(false),[showChapters,setShowChapters]=useState(false),[mapFilter,setMapFilter]=useState("started")
 const [guided,setGuided]=useState(params.get("guide")==="daniil")
 const companion=useRef<HTMLElement>(null)
 function showGuide(){
  setGuided(true)
  requestAnimationFrame(()=>{companion.current?.scrollIntoView({block:"start"});companion.current?.focus({preventScroll:true})})
 }
 const scrollTarget=useRef<"chapter"|"verse"|null>(null)
 const chapterHeading=useRef<HTMLHeadingElement>(null)
 const requestVerse=useRef(1)
 const chapterKey=place.book+":"+place.chapter,marked=read.includes(chapterKey)
 const currentVerses=verses.length>0&&matchesChapter(verses[0],place)
 const readable=!loading&&currentVerses&&!error&&loadedTranslation===translation
 const chosen=readable?verses.find(v=>v.verse===place.verse):undefined
 const idx=chapters.indexOf(place.chapter),nextPlace=readable&&idx>=0?(idx<chapters.length-1?{book:place.book,chapter:chapters[idx+1],verse:1}:place.book<66?{book:place.book+1,chapter:1,verse:1}:null):null
 const progress=bookProgress(read,place.book,chapters)
 const normalizeSearch=(value:string)=>value.toLocaleLowerCase("ru").replace(/ё/g,"е").trim()
 const query=normalizeSearch(chapterQuery)
 const chapterMatches=useMemo(()=>readable&&query.length>=2?verses.filter(v=>normalizeSearch(v.text).includes(query)):[],[readable,query,verses])
 const matchIndex=chapterMatches.findIndex(v=>v.verse===place.verse)
 function moveMatch(direction:number){if(!chapterMatches.length)return;const next=matchIndex<0?(direction>0?0:chapterMatches.length-1):(matchIndex+direction+chapterMatches.length)%chapterMatches.length;openPassage(chapterMatches[next],"verse")}
 useEffect(()=>{setChapterQuery("")},[place.book,place.chapter,translation])

 useEffect(()=>{
  const refresh=()=>{try{setRead(parseReadChapters(localStorage.getItem(CHAPTERS_KEY)));setRecent(parseRecent(localStorage.getItem(RECENT_KEY)));setReadStorage(true)}catch{setReadStorage(false)}}
  refresh();try{const p=parseReaderPrefs(localStorage.getItem(READER_PREF_KEY));setSize(p.size);setEdition(p.edition)}catch{}setStorageReady(true)
  addEventListener("storage",refresh);return()=>removeEventListener("storage",refresh)
 },[])
 const bookParam=params.get("book"),chapterParam=params.get("chapter"),verseParam=params.get("verse"),translationParam=params.get("translation"),endParam=params.get("end")
 const [requestedRange,setRequestedRange]=useState<{book:number;chapter:number;start:string|null;end:string|null}|null>(null)
 useEffect(()=>{
  const direct={book:Number(bookParam),chapter:Number(chapterParam),verse:Number(verseParam)||1}
  setRequestedRange(validPlace(direct)&&endParam?{book:direct.book,chapter:direct.chapter,start:verseParam,end:endParam}:null)
  if(validPlace(direct)){requestVerse.current=direct.verse;scrollTarget.current=verseParam&&!endParam&&params.get("guide")!=="daniil"?"verse":null;setPlace(direct)}
  else try{const saved:unknown=JSON.parse(localStorage.getItem(PLACE_KEY)||"null");if(validPlace(saved)){requestVerse.current=saved.verse;setPlace(saved)}}catch{}
  try{setTranslation(translationOf(translationParam||localStorage.getItem(TRANSLATION_KEY)))}catch{setTranslation(translationOf(translationParam))}
  setReady(true)
 },[bookParam,chapterParam,verseParam,translationParam,endParam])
 useEffect(()=>{
  if(!ready)return
  const controller=new AbortController()
  setLoading(true);setError("");setVerses([]);setChapters([]);setMessage("")
  fetch(`/api/bible-search?mode=chapter&book=${place.book}&chapter=${place.chapter}&translation=${translation}`,{signal:controller.signal}).then(async res=>{
   const d=await res.json()
   if(!res.ok||!Array.isArray(d.results)||!d.results.length||!Array.isArray(d.chapters))throw Error(d.error||"Глава недоступна.")
   if(controller.signal.aborted)return
   const rows:Verse[]=d.results
   const requested=requestVerse.current
   const selection=rows.some(v=>v.verse===requested)?requested:rows[0].verse
   if(selection!==requested)setMessage("Такого номера стиха в этой главе нет. Открыт первый доступный стих.")
   setVerses(rows);setLoadedTranslation(translation);setChapters(d.chapters);setPlace(p=>({...p,verse:selection}))
  }).catch(()=>{if(!controller.signal.aborted){setError("Не удалось открыть главу. Проверь ссылку или выбери другую книгу и главу.");scrollTarget.current=null}}).finally(()=>{if(!controller.signal.aborted)setLoading(false)})
  return()=>controller.abort()
 },[place.book,place.chapter,ready,retry,translation])
 useEffect(()=>{
  setAlternateRows([]);setAlternateStatus("")
  if(!ready||!compareRussian)return
  const controller=new AbortController();setAlternateStatus("Загрузка второго перевода…")
  fetch(`/api/bible-search?mode=chapter&book=${place.book}&chapter=${place.chapter}&translation=${alternate}`,{signal:controller.signal}).then(async res=>{const data=await res.json();if(!res.ok||!Array.isArray(data.results))throw Error();if(!controller.signal.aborted){setAlternateRows(data.results);setAlternateStatus("")}}).catch(()=>{if(!controller.signal.aborted)setAlternateStatus("Второй перевод временно недоступен.")})
  return()=>controller.abort()
 },[ready,compareRussian,place.book,place.chapter,alternate])
 useEffect(()=>{
  if(!ready||!storageReady||!readable||!chosen)return
  try{
   localStorage.setItem(PLACE_KEY,JSON.stringify(place))
   const list=rememberPassage(parseRecent(localStorage.getItem(RECENT_KEY)),place);localStorage.setItem(RECENT_KEY,JSON.stringify(list));setRecent(list)
  }catch{setReadStorage(false)}
 },[ready,storageReady,readable,chosen,place])
 useEffect(()=>{
  if(!storageReady)return
  try{localStorage.setItem(READER_PREF_KEY,JSON.stringify({size,edition}))}catch{}
 },[size,edition,storageReady])
 useEffect(()=>{if(edition==="leningrad"&&place.book>=40)setEdition("web")},[place.book,edition])
 useEffect(()=>{
  if(!readable||!scrollTarget.current)return
  const target=scrollTarget.current==="verse"?document.getElementById("bible-verse-"+place.verse):chapterHeading.current
  scrollTarget.current=null
  target?.scrollIntoView({block:"start",behavior:"instant"})
 },[readable,place.verse])

 function changeTranslation(value:string){
  const next=translationOf(value);if(next===translation)return
  requestVerse.current=place.verse;setLoading(true);setTranslation(next)
  try{localStorage.setItem(TRANSLATION_KEY,next)}catch{}
 }
 function openPassage(p:Place,scroll:"chapter"|"verse"|null=null){
  if(!validPlace(p))return
  setRequestedRange(null)
  requestVerse.current=p.verse;scrollTarget.current=scroll;setMessage("");setJumpError("")
  if(matchesChapter(p,place)&&readable){
   const selected=verses.find(v=>v.verse===p.verse)
   if(!selected){setJumpError("В этой главе нет стиха с таким номером.");scrollTarget.current=null;return}
   setPlace({...p})
   if(p.verse===place.verse&&scroll){scrollTarget.current=null;(scroll==="chapter"?chapterHeading.current:document.getElementById("bible-verse-"+p.verse))?.scrollIntoView({block:"start",behavior:"instant"})}
  }else{
   if(matchesChapter(p,place))setRetry(r=>r+1)
   setLoading(true);setPlace(p)
  }
 }
 function submitJump(e:FormEvent){e.preventDefault();const p=parseReference(jump);if(!p){setJumpError("Введи книгу и главу или стих, например: Ин. 3:16, Рим. 8, 1 Кор. 13:4.");return}openPassage(p,"verse");setJump("")}
 function setReadMark(next:boolean){
  if(!readable)return false
  try{const list=parseReadChapters(localStorage.getItem(CHAPTERS_KEY));const updated=next?[...new Set([...list,chapterKey])]:list.filter(v=>v!==chapterKey);localStorage.setItem(CHAPTERS_KEY,JSON.stringify(updated));setRead(updated);setReadStorage(true);return true}catch{setReadStorage(false);setMessage("Не удалось сохранить отметку на устройстве.");return false}
 }
 function clearRecent(){try{localStorage.removeItem(RECENT_KEY);setRecent([])}catch{setReadStorage(false);setMessage("Не удалось очистить историю на устройстве.")}}
 function finishChapter(){if(marked||setReadMark(true)){if(nextPlace)openPassage(nextPlace,"chapter");else setMessage("Последняя глава отмечена. Слава Богу за этот путь чтения!")}}
 async function save(){if(!chosen?.text||saving)return;setSaving(true);setMessage("");try{const {saveAccountBookmark}=await import("@/lib/member-client");const ok=await saveAccountBookmark({href:passageHref(chosen,translation),title:chosen.reference+" · "+info.name});setMessage(ok?"Стих сохранён в избранном аккаунта.":"Войди в аккаунт или сохрани стих на устройстве.")}catch{setMessage("Не удалось сохранить в аккаунте.")}finally{setSaving(false)}}
 async function copy(){if(!chosen?.text)return;try{await navigator.clipboard.writeText(chosen.text+" — "+chosen.reference+" ("+info.name+") "+new URL(passageHref(chosen,translation),location.origin).href);setMessage("Стих и ссылка скопированы.")}catch{setMessage("Не удалось скопировать. Выдели текст вручную.")}}
 return <section className={s.study} data-focus-reading={focus}>
  {!focus&&<><section id="bible-companion" ref={companion} aria-label="Читаем с Даниилом" tabIndex={-1} style={{scrollMarginTop:115,minWidth:0}}>
   <BibleCompanion open={guided} toggle={()=>setGuided(v=>!v)} chosen={chosen} verses={readable?verses:[]}
    edition={info.name} size={size} error={!!error} select={openPassage}/>
  </section>
  <div className={s.quick}><a href={passageHref(place,translation,"/audio-bible")}>▶ Слушать эту главу</a><a href="/favorite-verses">♡ Избранные стихи</a><a href="/bible-search">Поиск по Писанию</a><a href="/verse-memory">Учить стихи</a><a href="/reading-plans">Планы чтения</a><a href="/bible-lexicon">Словарь</a></div>
  <div className={s.panel}>
   <form onSubmit={submitJump} className={s.bibleJump}><label htmlFor="bible-jump">Перейти к месту Писания<input id="bible-jump" value={jump} onChange={e=>{setJump(e.target.value);setJumpError("")}} placeholder="Например, Ин. 3:16 или Рим. 8" maxLength={100} autoComplete="off" aria-invalid={!!jumpError}/></label><button className={s.primary} type="submit">Открыть →</button></form>
   {jumpError&&<p role="alert" className={s.bibleError}>{jumpError}</p>}
   <div className={s.bibleOverview}><div><small>Мой путь чтения</small><strong>{read.length} <span>глав отмечено</span></strong></div><div><small>Текущая книга</small><strong>{progress.completed} / {progress.total||"—"} <span>глав</span></strong>{progress.total>0&&<progress value={progress.completed} max={progress.total} aria-label="Прочитано глав текущей книги"/>}</div></div>
   <div className={s.bibleDisclosure}>
    <button type="button" aria-expanded={showRecent} onClick={()=>setShowRecent(v=>!v)}>Недавние места {recent.length?"("+recent.length+")":""} {showRecent?"↑":"↓"}</button>
    <button type="button" aria-expanded={showChapters} onClick={()=>setShowChapters(v=>!v)}>Карта глав {showChapters?"↑":"↓"}</button>
   </div>
   <SavedPassageLibrary translation={translation}/><details style={{border:"1px solid var(--line)",borderRadius:14,padding:12,margin:"10px 0",background:"var(--card)"}}><summary style={{cursor:"pointer",fontWeight:650}}>Моя карта чтения Библии</summary><p className={s.muted}>Отмеченные главы по книгам. Здесь нет соревнования — возвращайся к Слову в своём темпе.</p><div className={s.actions} role="group" aria-label="Фильтр книг">{[["started","Начатые"],["old","Ветхий Завет"],["new","Новый Завет"]].map(([key,label])=><button type="button" key={key} aria-pressed={mapFilter===key} onClick={()=>setMapFilter(key)}>{label}</button>)}</div><div style={{display:"grid",gap:8,gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,180px),1fr))",marginTop:10}}>{BOOKS.map((name,i)=>({name,book:i+1,count:read.filter(key=>key.startsWith((i+1)+":")).length})).filter(b=>mapFilter==="started"?b.count>0:mapFilter==="old"?b.book<=39:b.book>39).map(b=><button type="button" key={b.book} onClick={()=>openPassage({book:b.book,chapter:1,verse:1},"chapter")} style={{textAlign:"left",padding:10,minHeight:44}}>{b.name}<small style={{display:"block"}}>Глав отмечено: {b.count}</small></button>)}</div>{mapFilter==="started"&&!read.length&&<p className={s.muted}>Отметь первую прочитанную главу, чтобы начать карту.</p>}</details>
   {showRecent&&<div className={s.bibleRecent}>{recent.length?recent.map(p=><button type="button" key={p.book+":"+p.chapter} onClick={()=>openPassage(p,"verse")}>{passageLabel(p)} →</button>):<small>Открой главу — здесь появится место чтения.</small>}{recent.length>0&&<button type="button" onClick={clearRecent}>Очистить недавние</button>}</div>}
   {showChapters&&<><p className={s.muted}>{BOOKS[place.book-1]} · ✓ означает прочитанную главу</p><div className={s.bibleChapters}>{chapters.length?chapters.map(n=><button type="button" key={n} aria-label={"Глава "+n+(read.includes(place.book+":"+n)?", прочитана":"")} aria-current={n===place.chapter?"location":undefined} data-read={read.includes(place.book+":"+n)} onClick={()=>openPassage({book:place.book,chapter:n,verse:1},"chapter")}>{n}{read.includes(place.book+":"+n)&&<span aria-hidden="true">✓</span>}</button>):<small>Карта станет доступна после загрузки главы.</small>}</div></>}
   <small className={s.muted}>История и отметки сохраняются только в этом браузере, доступны на общем устройстве и не публикуются.{storageReady&&!readStorage?" Хранилище недоступно.":""}</small>
   <div className={s.fields}><label>Русский перевод<select value={translation} onChange={e=>changeTranslation(e.target.value)}>{RUSSIAN_EDITIONS.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label><label>Книга<select value={place.book} onChange={e=>openPassage({book:Number(e.target.value),chapter:1,verse:1})}><optgroup label="Ветхий Завет">{BOOKS.slice(0,39).map((b,i)=><option value={i+1} key={b}>{b}</option>)}</optgroup><optgroup label="Новый Завет">{BOOKS.slice(39).map((b,i)=><option value={i+40} key={b}>{b}</option>)}</optgroup></select></label><label>Глава<select disabled={!readable} value={place.chapter} onChange={e=>openPassage({book:place.book,chapter:Number(e.target.value),verse:1})}>{(chapters.length?chapters:[place.chapter]).map(v=><option key={v}>{v}</option>)}</select></label><label>Стих<select disabled={!readable} value={place.verse} onChange={e=>openPassage({...place,verse:Number(e.target.value)},"verse")}>{(readable?verses.map(v=>v.verse):[place.verse]).map(v=><option key={v}>{v}</option>)}</select></label></div>
   <div className={s.actions}><button disabled={!readable||idx<=0} onClick={()=>openPassage({book:place.book,chapter:chapters[idx-1],verse:1})}>← Предыдущая глава</button><button disabled={!nextPlace} onClick={()=>nextPlace&&openPassage(nextPlace)}>Следующая глава →</button><button type="button" aria-pressed={marked} disabled={!readStorage||!readable} onClick={()=>setReadMark(!marked)}>{marked?"✓ Глава прочитана · отменить":"Отметить главу прочитанной"}</button></div>
   <div className={s.comparison}><label>Сравнить с другим переводом<select value={edition} onChange={e=>setEdition(e.target.value)}>{EDITIONS.filter(e=>e[0]!=="leningrad"||place.book<=39).map(([v,t])=><option value={v} key={v}>{t}</option>)}</select></label><a className={s.primary} href={`/bible-parallel?read=1&book=${CODES[place.book-1]}&chapter=${place.chapter}&edition=${edition}&mode=chapter`}>Открыть параллельную главу →</a></div><small>Другие русские переводы (внешнее чтение): <a href={`https://bible.by/nrt/${place.book}/${place.chapter}/`} target="_blank" rel="noreferrer">Новый русский перевод (НРП)</a> · <a href="https://bible.by/" target="_blank" rel="noreferrer">Каталог других переводов</a>.</small><br/><small>Другие языки сайта: <a href="/language/uk">Українська</a> · <a href="/language/it">Italiano</a> · <a href="/language/en">English</a></small>
  </div></>}
  <article className={s.panel} data-bible-reader>
   <div className={s.bibleReaderHead}><div><small>{info.name}</small><h2 ref={chapterHeading} tabIndex={-1}>{BOOKS[place.book-1]} {place.chapter}</h2></div><button type="button" aria-pressed={focus} onClick={()=>setFocus(v=>!v)}>{focus?"← Все инструменты":"Режим чтения"}</button></div>
   <div className={s.bibleTextSizes} aria-label="Размер текста"><span>Размер текста</span>{([["normal","А"],["large","А+"],["extra","А++"]] as const).map(([id,label])=><button key={id} type="button" aria-pressed={size===id} aria-label={id==="normal"?"Обычный размер":id==="large"?"Крупный размер":"Очень крупный размер"} onClick={()=>setSize(id)}>{label}</button>)}</div>
   <div className={s.actions}><button type="button" aria-pressed={compareRussian} onClick={()=>setCompareRussian(v=>!v)}>{compareRussian?"Скрыть второй русский перевод":"Сравнить два русских перевода"}</button><a href={passageHref(place,translation,"/audio-bible")}>▶ Слушать</a></div>
   {compareRussian&&<p className={s.muted}>Рядом с выбранным стихом показывается {editionInfo(alternate).name}. Номера стихов в переводах иногда различаются; сравнивай контекст. {alternateStatus}</p>}
   {readable&&!focus&&requestedRange&&requestedRange.book===place.book&&requestedRange.chapter===place.chapter&&!sharedPassageRange(requestedRange.start,requestedRange.end,verses.map(v=>v.verse))&&<p role="status" className={s.muted}>Диапазон из ссылки недоступен в этой главе или переводе. Можно выбрать отрывок вручную.</p>}
   {readable&&!focus&&<PassageStudy key={chapterKey+":"+translation} verses={verses} label={BOOKS[place.book-1]+" "+place.chapter} edition={info.name} chapterKey={chapterKey} translation={translation} shared={requestedRange&&requestedRange.book===place.book&&requestedRange.chapter===place.chapter?sharedPassageRange(requestedRange.start,requestedRange.end,verses.map(v=>v.verse)):null}/>}
   {readable&&!focus&&<details style={{border:"1px solid var(--line)",borderRadius:14,padding:12,margin:"8px 0",background:"var(--card)"}} data-ci-chapter-search="232"><summary style={{cursor:"pointer",fontWeight:650}}>Найти слово в этой главе</summary><div style={{display:"grid",gap:10,marginTop:10}}><label>Слово или фраза<input type="search" value={chapterQuery} maxLength={100} onChange={e=>setChapterQuery(e.target.value)} placeholder="Например: любовь" style={{display:"block",width:"100%",padding:10,marginTop:4,border:"1px solid var(--line)",borderRadius:10,background:"var(--bg)",color:"var(--ink)",font:"inherit"}}/></label><p className={s.muted} role="status">{query.length<2?"Введи не менее двух символов. Поиск только в открытой главе и выбранном переводе.":"Совпадений: "+chapterMatches.length}</p>{chapterMatches.length>0&&<><div className={s.actions} role="group" aria-label="Переход между совпадениями"><button type="button" onClick={()=>moveMatch(-1)}>← Предыдущее</button><span aria-live="polite">{matchIndex>=0?(matchIndex+1)+" / "+chapterMatches.length:"Выбери совпадение"}</span><button type="button" onClick={()=>moveMatch(1)}>Следующее →</button></div><div className={s.actions} role="group" aria-label="Найденные стихи">{chapterMatches.map(v=><button type="button" key={v.verse} aria-pressed={place.verse===v.verse} onClick={()=>openPassage(v,"verse")}>{v.verse}</button>)}</div></>}{query&&<button type="button" onClick={()=>setChapterQuery("")} style={{justifySelf:"start",minHeight:36}}>Очистить поиск</button>}</div></details>}
   <p className={s.muted}>Нажми на стих, чтобы сохранить или скопировать его со ссылкой.</p>
   {loading?<p role="status">Загрузка главы…</p>:error?<div role="alert"><p>{error}</p><div className={s.actions}><button onClick={()=>setRetry(r=>r+1)}>Повторить</button><button onClick={()=>{setFocus(false);openPassage({book:place.book,chapter:1,verse:1})}}>К первой главе</button></div></div>:<div className={s.verses} data-size={size}>{verses.map(v=><div key={v.verse} className={s.verse} data-selected={chosen?.verse===v.verse} id={"bible-verse-"+v.verse}><button className={s.verseText} type="button" aria-pressed={chosen?.verse===v.verse} onClick={()=>{requestVerse.current=v.verse;setPlace(p=>({...p,verse:v.verse}));setMessage("")}}><b>{v.verse}</b><span>{v.text||"В источнике этот номер стиха оставлен пустым."}</span></button>{chosen?.verse===v.verse&&v.text&&<div className={s.verseActions}>{compareRussian&&!alternateStatus&&<div style={{width:"100%",padding:"12px 14px",border:"1px solid var(--line)",borderRadius:12,background:"var(--card)"}}><small>{editionInfo(alternate).name} · {v.reference}</small><p style={{margin:"6px 0"}}>{alternateRows.find(row=>row.book===place.book&&row.chapter===place.chapter&&row.verse===v.verse)?.text||"В этом переводе стих с таким номером отсутствует или пуст."}</p></div>}<FavoriteVerseButton reference={referenceFor(v.reference,translation)} text={v.text}/>{userId?<button disabled={saving} onClick={save}>В аккаунт</button>:<a href="/account?mode=signup">Создать аккаунт</a>}{!focus&&<button type="button" onClick={showGuide}>Читать с Даниилом</button>}<button onClick={copy}>Копировать стих</button><a href={passageHref(v,translation,"/audio-bible")}>▶ Слушать отсюда</a>{message&&<small role="status">{message}</small>}</div>}</div>)}</div>}
   {readable&&!focus&&<details style={{border:"1px solid var(--line)",borderRadius:14,padding:12,margin:"10px 0",background:"var(--card)"}}><summary style={{cursor:"pointer",fontWeight:650}}>Размышление над прочитанным</summary><p className={s.muted}>Вопросы для личного изучения {BOOKS[place.book-1]} {place.chapter}, не готовое толкование.</p><ol><li>Что автор говорит в контексте этой главы?</li><li>Что этот отрывок открывает о Боге и Его действиях?</li><li>Как ответить на прочитанное с верой, любовью и молитвой?</li></ol><button type="button" onClick={showGuide}>Размышлять с Даниилом</button><ChapterNotes key={chapterKey} chapterKey={chapterKey}/></details>}
   {readable&&<div className={s.bibleFinish}><div><strong>{marked?"✓ Глава отмечена":"Прочитал эту главу?"}</strong><p>Продолжай в своём темпе.</p></div><div className={s.actions}><button type="button" className={s.primary} disabled={!readStorage&&!marked} onClick={finishChapter}>{nextPlace?(marked?"Продолжить чтение →":"Отметить и читать дальше →"):(marked?"Глава прочитана":"Отметить прочитанной")}</button>{idx>0&&<button type="button" onClick={()=>openPassage({book:place.book,chapter:chapters[idx-1],verse:1},"chapter")}>← Назад</button>}{nextPlace&&<button type="button" onClick={()=>openPassage(nextPlace,"chapter")}>Дальше без отметки →</button>}</div></div>}
  </article>
  <p className={s.muted}>Источник текста: <a href={info.source} target="_blank" rel="noreferrer">{info.credit}</a>. {translation==="rob"&&<>Текст из USFM без редакторских изменений; нумерация из оригинала. <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">Лицензия</a>. Номера стихов могут отличаться в разных переводах.</>}</p>
 </section>
}
