"use client";
import { useState } from "react";
import { FavoriteVerseButton } from "@/components/VerseFavorites";
import type { CSSProperties, FormEvent } from "react";

type Verse = { book:number; chapter:number; verse:number; reference:string; text:string };
type Criteria = { q:string; topic:string; testament:string; book:string };
const TOPICS = ["Любовь","Благодать","Спасение","Вера","Грех","Прощение","Молитва","Гнев","Зависть","Дары","Церковь","Вечность","Ад","Рай","Страх","Одиночество","Искушения","Сомнения","Мир","Идентичность"];
const BOOKS = ["Бытие","Исход","Левит","Числа","Второзаконие","Иисус Навин","Судьи","Руфь","1 Царств","2 Царств","3 Царств","4 Царств","1 Паралипоменон","2 Паралипоменон","Ездра","Неемия","Есфирь","Иов","Псалтирь","Притчи","Екклесиаст","Песнь песней","Исаия","Иеремия","Плач Иеремии","Иезекииль","Даниил","Осия","Иоиль","Амос","Авдий","Иона","Михей","Наум","Аввакум","Софония","Аггей","Захария","Малахия","Матфея","Марка","Луки","Иоанна","Деяния","Римлянам","1 Коринфянам","2 Коринфянам","Галатам","Ефесянам","Филиппийцам","Колоссянам","1 Фессалоникийцам","2 Фессалоникийцам","1 Тимофею","2 Тимофею","Титу","Филимону","Евреям","Иакова","1 Петра","2 Петра","1 Иоанна","2 Иоанна","3 Иоанна","Иуды","Откровение"];
const panel:CSSProperties={background:"#fffdf9",border:"1px solid #e8dfd3",borderRadius:20,padding:"clamp(16px,4vw,30px)",marginBottom:16};
const base:CSSProperties={font:"inherit",color:"#332b27",border:"1px solid #d9cbb9",borderRadius:12,padding:"10px 14px",background:"#fff"};
const primary:CSSProperties={...base,background:"#855139",color:"#fff",borderColor:"#855139",cursor:"pointer",fontWeight:600};
const secondary:CSSProperties={...base,cursor:"pointer"};
export default function BibleSearchPage(){
  const [query,setQuery]=useState(""); const [topic,setTopic]=useState(""); const [testament,setTestament]=useState(""); const [book,setBook]=useState("");
  const [last,setLast]=useState<Criteria|null>(null), [results,setResults]=useState<Verse[]>([]), [total,setTotal]=useState(0), [offset,setOffset]=useState(0), [busy,setBusy]=useState(false), [error,setError]=useState(""), [copied,setCopied]=useState("");
  async function search(criteria:Criteria, start=0){
    if(busy) return; if(!criteria.q.trim() && !criteria.topic){setError("Введите слово, библейскую ссылку или выберите тему.");return;}
    setBusy(true);setError("");setCopied("");setLast(criteria);setOffset(start);setResults([]);setTotal(0);
    try {const params=new URLSearchParams({...criteria,offset:String(start)}); const response=await fetch("/api/bible-search?"+params); const data=await response.json(); if(!response.ok) throw Error(data.error||"Поиск временно недоступен.");setResults(data.results);setTotal(data.total);}
    catch(e){setError(e instanceof Error?e.message:"Не удалось выполнить поиск.");} finally{setBusy(false);}
  }
  function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();void search({q:query,topic,testament,book});}
  function choose(t:string){setTopic(t);setQuery("");void search({q:"",topic:t,testament,book});}
  async function copy(v:Verse){try{await navigator.clipboard.writeText(v.text+" — "+v.reference+" (Синодальный перевод)");setCopied(v.reference);}catch{setCopied("Не удалось скопировать. Выделите текст вручную.");}}
  return <main style={{maxWidth:1000,margin:"0 auto",padding:"clamp(16px,4vw,44px)",color:"#332b27",lineHeight:1.55}}>
    <a href="/#bible-tools" style={{color:"#855139"}}>← Христос в тебе</a>
    <header style={{margin:"24px 0"}}><p style={{color:"#855139",fontWeight:700,margin:0}}>Изучение Писания</p><h1 style={{fontSize:"clamp(30px,5vw,48px)",margin:"6px 0"}}>Библейский поиск</h1><p>Найди стих по слову, теме или ссылке. Синодальный перевод · 66 книг Ветхого и Нового Заветов.</p><a href="/favorite-verses" style={{...secondary,display:"inline-block",textDecoration:"none"}}>♡ Избранные стихи</a> <a href="/bible-parallel" style={{...primary,display:"inline-block",textDecoration:"none",marginTop:8}}>Параллельная Библия и новые слова</a></header>
    <section style={panel} aria-label="Поиск по Писанию">
      <form onSubmit={submit} style={{display:"grid",gap:14}}>
        <label style={{fontWeight:600}}>Слово или библейская ссылка<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setTopic("");}} placeholder="Например: благодать или Ин. 3:16" maxLength={100} style={{...base,width:"100%",boxSizing:"border-box",display:"block",marginTop:6}} /></label>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12}}><label>Завет<select value={testament} onChange={e=>{setTestament(e.target.value);setBook("");}} style={{...base,width:"100%",display:"block"}}><option value="">Вся Библия</option><option value="old">Ветхий Завет</option><option value="new">Новый Завет</option></select></label><label>Книга<select value={book} onChange={e=>setBook(e.target.value)} style={{...base,width:"100%",display:"block"}}><option value="">Все книги</option>{BOOKS.map((name,i)=>((testament!=="old"||i<39)&&(testament!=="new"||i>=39))?<option key={i} value={i+1}>{name}</option>:null)}</select></label></div>
        <button type="submit" disabled={busy} style={primary}>{busy?"Ищем…":"Найти в Библии"}</button>
      </form>
      <h2 style={{fontSize:19,margin:"24px 0 10px"}}>Библия по темам</h2><p style={{fontSize:14,margin:"0 0 12px"}}>Тематический поиск учитывает связанные слова, но не заменяет толкование контекста.</p>
      <div style={{display:"flex",flexWrap:"wrap",gap:8}}>{TOPICS.map(t=><button type="button" key={t} disabled={busy} aria-pressed={topic===t} onClick={()=>choose(t)} style={topic===t?primary:secondary}>{t}</button>)}</div>
    </section>
    <section aria-label="Результаты поиска" aria-busy={busy}>
      {busy&&<p role="status">Загружаем текст Библии и ищем совпадения. Первый запрос может занять несколько секунд.</p>}
      {error&&<div role="alert" style={panel}><p>{error}</p>{last&&<button style={secondary} disabled={busy} onClick={()=>search(last,offset)}>Повторить поиск</button>}</div>}
      {!busy&&!error&&last&&<><h2 style={{fontSize:22}}>Результаты: {total}</h2><p>{last.topic||last.q}{total>0&&" · "+(offset+1)+"–"+Math.min(offset+30,total)+" из "+total}</p>{total===0&&<p>Совпадений нет. Попробуйте другое слово, уберите фильтр или проверьте ссылку.</p>}</>}
      <p role="status" style={{minHeight:20,fontSize:14,color:"#855139"}}>{copied&&(copied.startsWith("Не удалось")?copied:"Скопировано: "+copied)}</p>
      {results.map(v=><article key={v.book+":"+v.chapter+":"+v.verse} style={panel}><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,flexWrap:"wrap"}}><h3 style={{fontSize:17,margin:0,color:"#855139"}}>{v.reference}</h3><button type="button" style={secondary} onClick={()=>copy(v)}>{copied===v.reference?"Скопировано ✓":"Копировать стих"}</button><FavoriteVerseButton reference={v.reference} text={v.text} /></div><p style={{fontSize:18,margin:"12px 0 0"}}>{v.text}</p></article>)}
      {!busy&&!error&&last&&total>30&&<nav aria-label="Страницы результатов" style={{display:"flex",justifyContent:"space-between",gap:12,margin:"18px 0"}}><button style={secondary} disabled={offset===0} onClick={()=>search(last,Math.max(0,offset-30))}>← Назад</button><button style={secondary} disabled={offset+30>=total} onClick={()=>search(last,offset+30)}>Далее →</button></nav>}
    </section>
    <footer style={{fontSize:13,color:"#75665c"}}>Источник: <a href="https://github.com/seven1m/open-bibles/blob/master/README.md" target="_blank" rel="noreferrer" style={{color:"#855139"}}>Open Bibles — Синодальный перевод, общественное достояние</a>. Читайте стихи в контексте главы. <a href="/#bible-tools" style={{color:"#855139"}}>Другие библейские инструменты</a>.</footer>
  </main>;
}
