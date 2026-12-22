"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

const main = [
  { title: "Обо мне", href: "/#about", text: "Кто я и чем живу", terms: "даниил биография знакомство обо мне" },
  { title: "Моя история", href: "/#story", text: "Как я встретил Иисуса", terms: "покаяние обращение свидетельство история" },
  { title: "Моё служение", href: "/ministry", text: "Церковь, молодёжь, евангелизация", terms: "пастор проповедь церковь служение приглашение" },
  { title: "Книги", href: "/books", text: "Книги и материалы для чтения", terms: "книга автор скачать pdf публикации" },
  { title: "Блог", href: "/blog", text: "Статьи и размышления", terms: "посты статьи блог слово публикации" },
  { title: "Мои свидетельства", href: "/my-testimonies", text: "Истории о Божьей благости", terms: "сны свидетельства молитва истории" },
]
const extra = [
  { title: "Слово на сегодня", href: "/word", text: "Стих, размышление и молитва", terms: "ежедневное слово дня" },
  { title: "Медиатека", href: "/media", text: "Видео, аудио и фотографии", terms: "слушать смотреть проповеди записи фото" },
  { title: "Вопросы и ответы", href: "/questions", text: "Задать вопрос", terms: "анонимные вопросы спросить" },
  { title: "Свидетельства читателей", href: "/#testimonies", text: "Истории посетителей", terms: "поделиться свидетельством" },
  { title: "Молитва и связь", href: "/#connect-ministry", text: "Попросить о молитве или пригласить", terms: "контакты связь молитвенная поддержка" },
  { title: "Прославление", href: "/worship", text: "Песни прославления", terms: "музыка песни слушать" },
  { title: "Поддержать служение", href: "/#support", text: "Поддержка проекта", terms: "пожертвование помощь поддержать" },
  { title: "Чат", href: "/#community-chat", text: "Общение", terms: "телеграм telegram сообщество" },
]
const normalize = (s: string) => s.toLocaleLowerCase("ru").replace(/ё/g, "е").trim()

export default function HomeNavigation() {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const words = normalize(query).split(/\s+/).filter(Boolean)
  const matches = words.length ? [...main, ...extra].filter(item => {
    const haystack = normalize(item.title + " " + item.text + " " + item.terms)
    return words.every(w => haystack.includes(w))
  }).slice(0, 6) : []
  const destination = query.trim().length < 2 ? "/search" : matches.length === 1 ? matches[0].href : "/search?q=" + encodeURIComponent(query.trim())
  return <section className="about" aria-labelledby="home-navigation-title" style={{paddingTop: 16}}>
    <div className="container">
      <div style={{maxWidth: 760, margin: "0 auto 28px"}}>
        <h2 id="home-navigation-title" style={{textAlign:"center", marginBottom:12}}>Поиск по сайту</h2>
        <form action="/search" method="get" role="search" style={{display:"flex",flexWrap:"wrap",gap:10}}>
          <label htmlFor="home-search" style={{position:"absolute",width:1,height:1,overflow:"hidden",clipPath:"inset(50%)"}}>Что вы ищете?</label>
          <input id="home-search" type="search" name="q" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key === "Enter" && query.trim().length >= 2){e.preventDefault(); router.push(destination)}}}
            placeholder="Например, книги, служение, моя история" maxLength={100} minLength={2} required
            style={{flex:"1 1 220px",minWidth:0,padding:"14px 18px",border:"1px solid #bcae99",borderRadius:14,background:"#fffdf8",color:"#29241f",fontSize:16}} />
          <a className="btn btn--dark" href={destination}>Найти →</a>
        </form>
        <p style={{marginTop:8}}><a className="textlink" href="/?verse=1">Открыть стих и молитву дня →</a></p>
        {query.trim().length >= 2 && <div aria-live="polite" style={{marginTop:10}}>
          {matches.length > 0 ? <ul style={{listStyle:"none",padding:0,display:"grid",gap:6}}>
            {matches.map(item=><li key={item.href}><a className="textlink" href={item.href}>{item.title} →</a></li>)}
          </ul> : <p>Раздел не найден. Нажмите «Найти», чтобы поискать в статьях.</p>}
        </div>}
      </div>
      <nav aria-label="Основные разделы" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,155px),1fr))",gap:12}}>
        {main.map(item=><a key={item.href} href={item.href} className="story__card story__card--sage"
          style={{padding:18,textDecoration:"none",color:"inherit",display:"block"}}>
          <strong style={{display:"block",fontSize:19}}>{item.title} →</strong>
          <span style={{display:"block",marginTop:4,fontSize:14}}>{item.text}</span>
        </a>)}
      </nav>
    </div>
  </section>
}
