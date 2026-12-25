"use client";
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import {parseReference,bibleHref} from "./bible-navigation.mjs";
import {savedReference,editionInfo,passageHref} from "./bible-editions.mjs";

type SavedVerse = { reference: string; text: string };
const KEY = "christinyou-favorite-verses-v1";
const EVENT = "christinyou-favorites-change";
const norm = (value: string) => value.toLocaleLowerCase("ru").replace(/ё/g,"е").replace(/[^а-яa-z0-9]/g,"");
const bookAliases = [["быт","бытие"],["исх","исход"],["лев","левит"],["чис","числа"],["втор","второзаконие"],["пс","псалтирь","псалом"],["притч","притчи"],["ис","исаия"],["иер","иеремия"],["плач","плач иеремии"],["иез","иезекииль"],["дан","даниил"],["мих","михей"],["авв","аввакум"],["мф","матфея","от матфея"],["мк","марка","от марка"],["лк","луки","от луки"],["ин","иоанна","от иоанна"],["деян","деяния"],["рим","римлянам"],["1кор","1 коринфянам"],["2кор","2 коринфянам"],["гал","галатам"],["еф","ефесянам"],["флп","филиппийцам"],["кол","колоссянам"],["1фес","1 фессалоникийцам"],["2фес","2 фессалоникийцам"],["1тим","1 тимофею"],["2тим","2 тимофею"],["тит","титу"],["флм","филимону"],["евр","евреям"],["иак","иакова"],["1пет","1 петра"],["2пет","2 петра"],["1ин","1 иоанна"],["2ин","2 иоанна"],["3ин","3 иоанна"],["иуд","иуды"],["откр","откровение"]];
function verseKey(reference: string) {
  const match = reference.trim().match(/^(.*?)\s*(\d+)\s*:\s*(\d+)(.*)$/);
  if (!match) return norm(reference);
  const book = norm(match[1]);
  const group = bookAliases.find(names => names.some(name => norm(name) === book));
  return (group ? norm(group[0]) : book) + ":" + Number(match[2]) + ":" + Number(match[3]) + norm(match[4]);
}
const sameVerse = (a: SavedVerse, b: SavedVerse) => verseKey(a.reference) === verseKey(b.reference);
const button: CSSProperties = {font:"inherit", border:"1px solid var(--line)", borderRadius:14, padding:"8px 13px", background:"var(--card)", color:"var(--ink)", cursor:"pointer", fontWeight:600};
const panel: CSSProperties = {background:"var(--card)", border:"1px solid var(--line)", borderRadius:20, padding:"clamp(16px,4vw,30px)", marginBottom:14};
function read(): SavedVerse[] {
  const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is SavedVerse => !!v && typeof v.reference === "string" && typeof v.text === "string" && !!v.reference.trim() && !!v.text.trim());
}
function useFavorites() {
  const [items,setItems] = useState<SavedVerse[]>([]);
  const [ready,setReady] = useState(false);
  const [error,setError] = useState("");
  useEffect(() => {
    const refresh = () => { try { setItems(read()); setError(""); } catch { setError("Хранилище браузера недоступно."); } setReady(true); };
    refresh();
    window.addEventListener(EVENT,refresh); window.addEventListener("storage",refresh);
    return () => { window.removeEventListener(EVENT,refresh); window.removeEventListener("storage",refresh); };
  },[]);
  function toggle(verse: SavedVerse) {
    try {
      const current = read();
      const next = current.some(v=>sameVerse(v,verse)) ? current.filter(v=>!sameVerse(v,verse)) : [verse,...current];
      localStorage.setItem(KEY,JSON.stringify(next));
      setItems(next); setError(""); window.dispatchEvent(new Event(EVENT));
    } catch { setError("Не удалось изменить избранное. Проверьте настройки хранилища браузера."); }
  }
  return {items,ready,error,toggle};
}
export function FavoriteVerseButton({reference,text}:SavedVerse) {
  const {items,ready,error,toggle} = useFavorites();
  const selected = items.some(v=>sameVerse(v,{reference,text}));
  return <span style={{display:"inline-flex",flexDirection:"column",alignItems:"flex-start",gap:4}}><button type="button" disabled={!ready} aria-pressed={selected} style={{...button,background:selected?"var(--bg)":"var(--card)",borderColor:selected?"var(--accent-ink)":"var(--line)"}} onClick={()=>toggle({reference,text})}>{selected?"♥ В избранном":"♡ В избранное"}</button>{error&&<small role="status">{error}</small>}</span>;
}
export function FavoriteVersesPage() {
  const {items,ready,error,toggle} = useFavorites();
  const [query,setQuery] = useState("");
  const [status,setStatus] = useState("");
  const results = items.filter(v=>!query.trim()||norm(v.reference+" "+v.text).includes(norm(query)));
  async function copy(v:SavedVerse) {
    try { await navigator.clipboard.writeText(v.text+" — "+savedReference(v.reference).reference+" ("+editionInfo(savedReference(v.reference).translation).name+")"); setStatus("Скопировано: "+v.reference); }
    catch { setStatus("Не удалось скопировать. Выделите текст вручную."); }
  }
  return <main style={{maxWidth:960,margin:"0 auto",padding:"clamp(16px,4vw,44px)",color:"var(--ink)",lineHeight:1.55}}>
    <a href="/bible" style={{color:"var(--accent-ink)"}}>← Библия</a>
    <header style={{...panel,background:"var(--card)",marginTop:24}}><p style={{color:"var(--accent-ink)",fontWeight:600,margin:0}}>Моя коллекция Писания</p><h1 style={{fontSize:"clamp(30px,5vw,48px)",margin:"8px 0"}}>Избранные стихи</h1><p>Сохраняй места Писания, к которым хочется возвращаться.</p><a href="/bible-search" style={{...button,display:"inline-block",background:"#855139",color:"white",textDecoration:"none"}}>Найти стих в Библии →</a> <a href="/verse-memory" style={{...button,display:"inline-block",marginTop:8,textDecoration:"none"}}>Запоминать Писание →</a></header>
    <p style={{fontSize:14,color:"var(--muted-strong)"}}>Стихи хранятся на этом устройстве в браузере. При очистке данных сайта коллекция может исчезнуть.</p>
    {!ready?<p role="status">Загрузка…</p>:<><h2 style={{fontSize:22}}>Сохранено: {items.length}</h2>{items.length>0&&<label style={{display:"block",marginBottom:14}}>Поиск по избранному<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Слова или ссылка" style={{...button,display:"block",width:"100%",boxSizing:"border-box",marginTop:6,fontWeight:400,cursor:"text"}} /></label>}{items.length===0&&!error&&<article style={panel}><h3>Здесь появятся твои любимые стихи</h3><p>Открой библейский поиск или стих дня и нажми «В избранное».</p><a href="/bible-search" style={{color:"var(--accent-ink)"}}>Открыть библейский поиск →</a></article>}{items.length>0&&results.length===0&&<p>Ничего не найдено.</p>}{results.map(v=><article key={v.reference+v.text} style={panel}><h3 style={{color:"var(--accent-ink)",margin:"0 0 8px"}}>{v.reference}</h3><p style={{fontSize:19,margin:"0 0 16px"}}>{v.text}</p><div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{parseReference(savedReference(v.reference).reference)&&<a style={button} href={passageHref(parseReference(savedReference(v.reference).reference)!,savedReference(v.reference).translation)}>Открыть в Библии →</a>}<button type="button" style={button} onClick={()=>copy(v)}>Копировать стих</button><button type="button" style={button} onClick={()=>toggle(v)}>Удалить из избранного</button></div></article>)}</>}
    <p role="status">{error||status}</p>
  </main>;
}
const memoryTopics: Record<string,SavedVerse[]> = {
  "Благодать и спасение": [
    {reference:"Еф. 2:8",text:"Ибо благодатью вы спасены через веру, и сие не от вас, Божий дар:"},
    {reference:"Рим. 8:1",text:"Итак нет ныне никакого осуждения тем, которые во Христе Иисусе живут не по плоти, но по духу,"},
    {reference:"1 Ин. 4:19",text:"Будем любить Его, потому что Он прежде возлюбил нас."},
  ],
  "Вера и надежда": [
    {reference:"2 Кор. 5:7",text:"ибо мы ходим верою, а не видением."},
    {reference:"Флп. 4:13",text:"Всё могу в укрепляющем меня Иисусе Христе."},
    {reference:"Пс. 55:4",text:"Когда я в страхе, на Тебя я уповаю."},
  ],
  "Молитва и мир": [
    {reference:"1 Фес. 5:17",text:"Непрестанно молитесь."},
    {reference:"1 Пет. 5:7",text:"Все заботы ваши возложите на Него, ибо Он печется о вас."},
    {reference:"Ин. 14:27",text:"Мир оставляю вам, мир Мой даю вам; не так, как мир дает, Я даю вам. Да не смущается сердце ваше и да не устрашается."},
  ],
  "Ученичество и любовь": [
    {reference:"Ин. 13:35",text:"По тому узнают все, что вы Мои ученики, если будете иметь любовь между собою."},
    {reference:"1 Кор. 16:14",text:"Всё у вас да будет с любовью."},
    {reference:"Гал. 5:22",text:"Плод же духа: любовь, радость, мир, долготерпение, благость, милосердие, вера,"},
  ],
};
const MEMORY_KEY = "christinyou-memory-v1";
const memoryId = (v: SavedVerse) => verseKey(v.reference)+"|"+norm(v.text);
export function VerseMemoryPage() {
  const {items,ready,error} = useFavorites();
  const [topic,setTopic] = useState(Object.keys(memoryTopics)[0]);
  const [index,setIndex] = useState(0);
  const [revealed,setRevealed] = useState(false);
  const [answer,setAnswer] = useState("");
  const [learned,setLearned] = useState<string[]>([]);
  const [status,setStatus] = useState("");
  const [onlyPractice,setOnlyPractice] = useState(false);
  useEffect(()=>{try{const data:unknown=JSON.parse(localStorage.getItem(MEMORY_KEY)??"[]");if(Array.isArray(data))setLearned(data.filter((v):v is string=>typeof v==="string"));}catch{setStatus("Не удалось прочитать сохранённый прогресс.");}},[]);
  const source = topic === "Избранные" ? items : (memoryTopics[topic] ?? []);
  const completed = source.filter(v=>learned.includes(memoryId(v))).length;
  const deck = onlyPractice ? source.filter(v=>!learned.includes(memoryId(v))) : source;
  const position = deck.length ? index % deck.length : 0;
  const current = deck[position];
  const primary: CSSProperties = {...button,background:"#855139",color:"white"};
  function reset(next=0){setIndex(next);setRevealed(false);setAnswer("");}
  function mark(known:boolean){
    if(!current)return;
    const id=memoryId(current);
    const next=known ? Array.from(new Set([...learned,id])) : learned.filter(v=>v!==id);
    setLearned(next);
    try{localStorage.setItem(MEMORY_KEY,JSON.stringify(next));setStatus(known?"Стих отмечен как выученный.":"Стих оставлен для повторения.");}catch{setStatus("Не удалось сохранить прогресс; он доступен до закрытия страницы.");}
    reset(onlyPractice&&known?position:position+1);
  }
  return <main style={{maxWidth:960,margin:"0 auto",padding:"clamp(16px,4vw,44px)",color:"var(--ink)",lineHeight:1.55}}>
    <a href="/bible" style={{color:"var(--accent-ink)"}}>← Изучать Библию</a>
    <header style={{...panel,background:"var(--card)",marginTop:24}}><p style={{margin:0,color:"var(--accent-ink)",fontWeight:600}}>Слово в сердце · Псалом 118:11</p><h1 style={{fontSize:"clamp(30px,5vw,48px)",margin:"8px 0"}}>Запоминание Писания</h1><p>Выбери тему, вспомни стих по его адресу, затем сравни с текстом. Повторяй в своём темпе.</p></header>
    <div style={{...panel}}><label>Тема<select value={topic} onChange={e=>{setTopic(e.target.value);reset();}} style={{...button,display:"block",width:"100%",marginTop:6}}>{[...Object.keys(memoryTopics),"Избранные"].map(t=><option key={t}>{t}</option>)}</select></label>
    <p>Выучено: <strong>{completed} из {source.length}</strong></p><progress value={completed} max={source.length||1} aria-label="Прогресс темы" style={{width:"100%",accentColor:"#66886e"}}/>
    <label style={{display:"flex",alignItems:"center",gap:9,marginTop:12}}><input type="checkbox" checked={onlyPractice} onChange={e=>{setOnlyPractice(e.target.checked);reset();}}/> Только стихи для повторения</label></div>
    {topic==="Избранные"&&!ready?<p>Загрузка…</p>:!current?<article style={panel}><h2>{source.length?"Все стихи темы отмечены!":"Нет сохранённых стихов"}</h2><p>{source.length?"Можно повторить их снова, отключив фильтр.":"Сохрани любимые места Писания, чтобы учить именно их."}</p><a href="/favorite-verses" style={{color:"var(--accent-ink)"}}>Мои избранные стихи →</a></article>:<article key={memoryId(current)} style={{...panel,background:"var(--card)",textAlign:"center"}}>
      <p style={{color:"var(--muted-strong)"}}>Карточка {position+1} из {deck.length}{learned.includes(memoryId(current))?" · выучено":""}</p>
      <h2 style={{fontSize:"clamp(24px,5vw,36px)",color:"var(--accent-ink)"}}>{current.reference}</h2>
      {!revealed?<><label style={{display:"block",textAlign:"left"}}>Вспомни текст (можно произнести вслух или написать)<textarea value={answer} onChange={e=>setAnswer(e.target.value)} rows={4} maxLength={10000} placeholder="Напиши, что помнишь…" style={{...button,width:"100%",boxSizing:"border-box",marginTop:8,fontWeight:400,cursor:"text"}}/></label><button style={{...primary,marginTop:16}} type="button" onClick={()=>setRevealed(true)}>Показать стих</button></>:<><p style={{fontSize:21,whiteSpace:"pre-wrap"}}>{current.text}</p><small>Синодальный перевод</small>{answer.trim()&&<p role="status" style={{background:"var(--bg)",padding:12,borderRadius:12}}>{norm(answer)===norm(current.text)?"Текст совпал!":"Сравни свой ответ с оригиналом и повтори при необходимости."}<br/>{answer}</p>}<div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center",marginTop:16}}><button type="button" style={button} onClick={()=>mark(false)}>Повторить ещё</button><button type="button" style={{...primary,background:"#51775d"}} onClick={()=>mark(true)}>Запомнил</button></div></>}
      <div style={{display:"flex",justifyContent:"space-between",gap:8,marginTop:24}}><button type="button" style={button} onClick={()=>reset((position+deck.length-1)%deck.length)}>← Назад</button><button type="button" style={button} onClick={()=>reset(position+1)}>Дальше →</button></div>
    </article>}
    <p role="status">{error||status}</p><p style={{fontSize:14,color:"var(--muted-strong)"}}>Отметки сохраняются только в этом браузере. Это помощник для личного изучения, не оценка твоей веры.</p><a href="/favorite-verses" style={{color:"var(--accent-ink)"}}>♡ Избранные стихи</a>
  </main>;
}
