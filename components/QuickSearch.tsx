"use client"
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react"
import { topics } from "@/lib/topics"
import { sitePages,searchSite } from "@/lib/site-search.mjs"
import { conceptSearch } from "@/lib/concept-search.mjs"
import {referenceDestination,BOOKS} from "./bible-navigation.mjs"
import s from "./QuickSearch.module.css"

const RECENT="christinyou-quick-search-v1"
const PAUSE_HISTORY="christinyou-quick-search-paused-v1"
function historyPaused(){try{return sessionStorage.getItem(PAUSE_HISTORY)==="1"}catch{return false}}
const pages=[
  ...sitePages,
  ...topics.map(t=>({title:t.title,href:"/topics/"+t.slug,description:t.description+" "+t.words.join(" "),kind:"Раздел"})),
]
function recent():string[]{
  try {
    const data:unknown=JSON.parse(sessionStorage.getItem(RECENT)||"[]")
    return Array.isArray(data)?data.filter((x):x is string=>typeof x==="string"&&x.length>=2&&x.length<=100).slice(0,5):[]
  } catch{return []}
}
function save(items:string[]){try{sessionStorage.setItem(RECENT,JSON.stringify(items.slice(0,5)))}catch{}}
export default function QuickSearch({navigate}:{navigate:(href:string)=>void}) {
  const dialog=useRef<HTMLDialogElement>(null),input=useRef<HTMLInputElement>(null),trigger=useRef<HTMLButtonElement>(null)
  const [query,setQuery]=useState(""),[history,setHistory]=useState<string[]>([]),[paused,setPaused]=useState(false)
  const [scope,setScope]=useState<"all"|"topics"|"pages">("all"),[limit,setLimit]=useState(6)
  const q=query.trim()
  const scripture=referenceDestination(q)
  const scopedPages=pages.filter(p=>scope==="all"||(scope==="topics"?p.href.startsWith("/topics/"):!p.href.startsWith("/topics/")))
  const exact=q.length>=2?searchSite(scopedPages,q,"Все",scopedPages.length).results:[]
  const related=q.length>=2?conceptSearch(scopedPages,q,scopedPages.length).results:[]
  const ranked=[...new Map([...exact,...related].map(item=>[item.href,item])).values()]
  const matches={total:ranked.length,results:ranked.slice(0,limit)}
  function open(){
    if(dialog.current?.open){input.current?.focus();return}
    setHistory(recent());setPaused(historyPaused());setQuery("");setScope("all");setLimit(6)
    if(!dialog.current?.open)dialog.current?.showModal()
    requestAnimationFrame(()=>input.current?.focus())
  }
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      const el=e.target as HTMLElement|null
      const editing=!!el?.closest("input,textarea,select,[contenteditable=true]")
      if((e.key.toLowerCase()==="k"&&(e.metaKey||e.ctrlKey))||(e.key==="/"&&!editing&&!e.metaKey&&!e.ctrlKey&&!e.altKey)){
        if(document.querySelector("dialog[open]")&&!dialog.current?.open)return
        e.preventDefault();open()
      }
    }
    addEventListener("keydown",key);return ()=>removeEventListener("keydown",key)
  },[])
  function go(href:string,term?:string){
    if(!paused&&term&&term.length>=2){const next=[term,...recent().filter(x=>x.toLocaleLowerCase("ru")!==term.toLocaleLowerCase("ru"))];save(next);setHistory(next)}
    dialog.current?.close()
    const destination=new URL(href,location.href)
    if(destination.origin===location.origin&&destination.pathname===location.pathname&&destination.search===location.search&&destination.hash){
      if(location.hash===destination.hash)window.dispatchEvent(new HashChangeEvent("hashchange"))
      else location.hash=destination.hash
      return
    }
    navigate(href)
  }
  function navigateResults(e:ReactKeyboardEvent<HTMLDialogElement>){
    if(q.length<2||!["ArrowDown","ArrowUp"].includes(e.key))return
    const results=Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>("[data-ci-search-result]")??[])
    if(!results.length)return
    const target=e.target as HTMLElement
    if(target!==input.current&&!results.includes(target as HTMLButtonElement))return
    e.preventDefault()
    const index=results.indexOf(target as HTMLButtonElement)
    if(target===input.current){results[e.key==="ArrowDown"?0:results.length-1]?.focus();return}
    const next=index+(e.key==="ArrowDown"?1:-1)
    if(next<0||next>=results.length)input.current?.focus();else results[next]?.focus()
  }
  return <>
    <button ref={trigger} type="button" className={s.trigger} onClick={open} aria-haspopup="dialog" aria-label="Открыть быстрый поиск" title="Поиск · Ctrl/⌘ K">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><span>Поиск</span>
    </button>
    <dialog ref={dialog} className={s.dialog} aria-labelledby="quick-search-title"
      onClose={()=>trigger.current?.focus({preventScroll:true})}
      onKeyDown={navigateResults}
      onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
      <div className={s.inner}>
        <header><div><h2 id="quick-search-title">Быстрый поиск</h2></div>
          <button type="button" className={s.close} onClick={()=>dialog.current?.close()} aria-label="Закрыть поиск">×</button></header>
        <form onSubmit={e=>{e.preventDefault();if(q.length>=2)go(scripture?.href||"/search?q="+encodeURIComponent(q),q)}}>
          <label htmlFor="quick-search-input" className="sr-only">Что ищем?</label>
          <input ref={input} id="quick-search-input" type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(6)}} minLength={2} maxLength={100} placeholder="Библия, тема, свидетельство…" autoComplete="off"/>
          <button type="submit" disabled={q.length<2}>{scripture?"В Библию →":"Найти →"}</button>
        </form>
        <details style={{marginBottom:8}}><summary style={{cursor:"pointer",color:"var(--muted-strong)",fontSize:".85rem"}}>Настройки истории поиска</summary><label data-ci-history-pause="320" style={{display:"flex",gap:8,alignItems:"center",fontSize:".85rem",marginTop:8}}><input type="checkbox" checked={paused} onChange={e=>{const value=e.target.checked;setPaused(value);try{sessionStorage.setItem(PAUSE_HISTORY,value?"1":"0")}catch{}}}/> Не запоминать новые запросы в этой вкладке</label><small>Запрос может остаться в адресе страницы и истории браузера.</small></details><div className={s.results} aria-live="polite">
          {q.length>=2 ? <>
            {scripture&&<div data-ci-quick-scripture="305"><h3>Место Писания</h3><button type="button" className={s.all} data-ci-search-result="scripture" onClick={()=>go(scripture.href,q)}>Открыть {BOOKS[scripture.place.book-1]} {scripture.place.chapter}:{scripture.place.verse}{scripture.end!==null&&scripture.end!==scripture.place.verse?"–"+scripture.end:""} в Библии →</button></div>}
            <h3>Результаты</h3><details style={{marginBottom:8}}><summary style={{cursor:"pointer",fontSize:".85rem"}}>Уточнить поиск</summary><div data-ci-search-scope="330" className={s.chips} role="group" aria-label="Область быстрых переходов">{([["all","Всё"],["pages","Разделы"],["topics","Темы"]] as const).map(([value,label])=><button type="button" key={value} aria-pressed={scope===value} style={scope===value?{outline:"2px solid var(--accent-ink)",outlineOffset:-2}:undefined} onClick={()=>{setScope(value);setLimit(6)}}>{label}</button>)}</div></details><small role="status">Найдено: {matches.total}</small>
            {matches.results.length ? <ul>{matches.results.map(p=><li key={p.href}><button type="button" data-ci-search-result="page" onClick={()=>go(p.href,q)}><strong>{p.title}</strong><small>{p.description}</small><span aria-hidden="true">→</span></button></li>)}</ul> : <p>Подходящих разделов нет.</p>}
            {matches.total>limit&&<button type="button" className={s.all} onClick={()=>setLimit(n=>n+6)}>Показать ещё переходы</button>}
            <button type="button" className={s.all} data-ci-search-result="all" onClick={()=>go("/search?q="+encodeURIComponent(q),q)}>Искать во всех материалах →</button>
          </> : <>
            <h3>Частые переходы</h3>
            <div className={s.chips}>{[["/bible","Библия"],["/my-testimonies","Мои свидетельства"],["/word","Слово дня"],["/books","Книги"],["/account","Моё пространство"],["/activities","Игры"],["/academy","Школа"],["/blog","Блог"]].map(([href,label])=><button type="button" key={href} onClick={()=>go(href)}>{label} →</button>)}</div>
            {history.length>0&&<details style={{marginTop:14}}><summary>Недавние запросы</summary><div className={s.historyHead}><button type="button" onClick={()=>{save([]);setHistory([])}}>Очистить</button></div>
              <div className={s.chips}>{history.map(term=><span key={term} style={{display:"inline-flex",maxWidth:"100%",gap:2}}><button type="button" onClick={()=>{setQuery(term);input.current?.focus()}}>{term}</button><button type="button" aria-label={"Убрать запрос "+term} onClick={()=>{const next=history.filter(item=>item!==term);save(next);setHistory(next);input.current?.focus()}}>×</button></span>)}</div></details>}
          </>}
        </div>
      </div>
    </dialog>
  </>
}
