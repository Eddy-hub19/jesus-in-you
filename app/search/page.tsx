import type {Metadata} from "next"
import {Footer,Header,Sprite} from "@/components/Chrome"
import {loadPosts,plain} from "@/lib/posts"
import {getCards} from "@/lib/cards"
import {topics} from "@/lib/topics"
import {getBooks} from "@/lib/books"
import {getStories} from "@/lib/stories"
import {getSections} from "@/lib/sections"
import {mediaRows} from "@/lib/media-catalog"
import {MEDIA_PREFIX,validMediaId} from "@/lib/media-item"
import {sitePages,searchExcerpt,type SearchEntry} from "@/lib/site-search.mjs"
import { conceptSearch } from "@/lib/concept-search.mjs"
import MentorNote from "@/components/MentorNote"
import styles from "./search.module.css"

export const metadata:Metadata={title:"Поиск по сайту",description:"Поиск разделов и статей.",robots:{index:false,follow:true}}
export const dynamic="force-dynamic"

export default async function SearchPage({searchParams}:{searchParams:Promise<{q?:string;kind?:string;page?:string}>}) {
  const params=await searchParams
  const q=(params.q||"").trim().slice(0,100)
  const kinds=["Все","Раздел","Статья","История","Книга","Запись"]
  const kind=kinds.includes(params.kind||"")?params.kind!:"Все"
  const entries:SearchEntry[]=sitePages.filter(entry => !["/academy", "/discipleship", "/faith-foundations"].includes(entry.href))
  if(q.length>=2) {
    for(const topic of topics) entries.push({title:topic.title,href:"/topics/"+topic.slug,description:[topic.description,...topic.words].join(" "),kind:"Раздел"})
    for(const card of await getCards()) {
      if(card.slug&&/^[a-z0-9-]{1,60}$/.test(card.slug)&&card.content?.length&&!/школа ученичества|академия|изучение божьего слова/i.test(card.title)) {
        const body=card.content.flatMap(b=>b.t==="text"?[b.v]:[]).join(" ")
        entries.push({title:card.title,href:"/b/"+card.slug,description:[card.text,body].join(" "),kind:"Раздел"})
      }
    }
    for (const book of await getBooks()) {
      if (/^[A-Za-z0-9_-]{1,120}$/.test(book.id)) entries.push({title:book.title,href:"/books/"+encodeURIComponent(book.id),description:[book.author,book.description].filter(Boolean).join(" · "),kind:"Книга"})
    }
    const [stories, sections, media] = await Promise.all([
      getStories().catch(() => []), getSections().catch(() => []), mediaRows().catch(() => [])
    ])
    const isLesson = (title: string, body: string) => /школа ученичества|академия|основы христианской веры|изучение божьего слова/i.test(title) || /начать обучение/i.test(body)
    stories.forEach((story, index) => {
      if (!isLesson(story.title, story.body)) entries.push({
        title: story.title, href: "/read/story/" + index, description: [story.label, story.preview, story.body].join(" "), kind: "История"
      })
    })
    sections.forEach((section, index) => {
      if (!isLesson(section.title, section.body)) entries.push({
        title: section.title, href: "/read/section/" + index, description: section.body, kind: "Раздел"
      })
    })
    for (const row of media) {
      try {
        const item = JSON.parse(row.value)
        if (!validMediaId(item.id) || row.key !== MEDIA_PREFIX + item.id || item.hidden ||
          !["photo","audio","video"].includes(item.kind) || typeof item.title !== "string") continue
        entries.push({title: item.title, href: "/media/item/" + item.id,
          description: [item.category, item.description, item.notes, item.sermon?.scripture, item.sermon?.series, item.sermon?.speaker].filter(v => typeof v === "string").join(" · "), kind: "Запись"})
      } catch { /* Ignore malformed catalogue entries. */ }
    }
    try {
      const posts=await loadPosts()
      for(const post of posts) {
        const body=plain(post.html)
        entries.push({title:post.title||body.slice(0,70)||"Статья "+post.id,
          href:"/blog/"+post.id,description:body,kind:"Статья"})
      }
    } catch { /* The static sections remain searchable if posts are unavailable. */ }
  }
  const all=q.length>=2?conceptSearch(entries,q,entries.length).results:[]
  const counts=Object.fromEntries(kinds.map(k=>[k,k==="Все"?all.length:all.filter(r=>r.kind===k).length]))
  const filtered=kind==="Все"?all:all.filter(r=>r.kind===kind)
  const size=20,pages=Math.max(1,Math.ceil(filtered.length/size))
  const requested=/^\d{1,6}$/.test(params.page||"")?Number(params.page):1
  const page=Math.min(pages,Math.max(1,requested))
  const found={total:filtered.length,results:filtered.slice((page-1)*size,page*size)}
  function searchHref(k:string,n=1) {
    const p=new URLSearchParams({q})
    if(k!=="Все")p.set("kind",k)
    if(n>1)p.set("page",String(n))
    return "/search?"+p.toString()
  }
  return <><Sprite/><Header base="/"/><main className={styles.main}>
    <h1>Поиск по сайту</h1>
    <p>Ищи историю, книгу, статью или запись по теме и своими словами.</p>
    {!q && <MentorNote pose="encouragement">Введи тему или слово из Писания, чтобы найти материалы.</MentorNote>}
    <form method="get" action="/search" className={styles.form}>
      <label>Что ищем<input type="search" name="q" defaultValue={q} maxLength={100} minLength={2} placeholder="Например, усыновление" required/></label>
      <label>Категория<select name="kind" defaultValue={kind}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label>
      <button type="submit">Найти</button>
    </form>
    <p><a href="/bible-search">Искать стих в Библии →</a> · <a href="/guide">Помощник по материалам →</a></p>
    {!q&&<section aria-label="Примеры поиска"><h2>Попробуйте найти</h2><div className={styles.facets}>
      {["Благодать","Молитва","Служение","Покаяние"].map(term=><a key={term} href={"/search?q="+encodeURIComponent(term)}>{term} →</a>)}
    </div></section>}
    {q.length>=2&&<section aria-label="Результаты поиска">
      <h2>Результаты · {found.total}</h2>
      <nav className={styles.facets} aria-label="Категории результатов">{kinds.map(k=><a key={k} href={searchHref(k)} aria-current={k===kind?"true":undefined}>{k} · {counts[k]}</a>)}</nav>
      {!found.total&&<div className={styles.empty}>
        <MentorNote pose="reading">По этому запросу ничего не найдено. Попробуй короче сформулировать тему или выбрать другой раздел.</MentorNote>
        <div className={styles.facets}>
          {kind!=="Все"&&<a href={searchHref("Все")}>Искать во всех категориях →</a>}
          <a href="/topics">Карта тем →</a><a href="/blog">Блог →</a><a href="/books">Книги →</a>
        </div>
      </div>}
      <ol className={styles.results}>{found.results.map((r,i)=><li key={r.href+":"+i}>
        <small>{r.kind}</small><h3><a href={r.href}>{r.title}</a></h3>
        <p>{searchExcerpt(r.description,q)}</p>
      </li>)}</ol>
      {pages>1&&<nav className={styles.pagination} aria-label="Страницы результатов">
        {page>1&&<a href={searchHref(kind,page-1)}>← Назад</a>}
        <span>Страница {page} из {pages}</span>
        {page<pages&&<a href={searchHref(kind,page+1)}>Дальше →</a>}
      </nav>}
    </section>}
  </main><Footer base="/"/></>
}
