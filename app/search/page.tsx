import type {Metadata} from "next"
import {Footer,Header,Sprite} from "@/components/Chrome"
import catalog from "@/data/academy-catalog.json"
import {loadPosts,plain} from "@/lib/posts"
import {sitePages,searchSite,searchExcerpt,type SearchEntry} from "@/lib/site-search.mjs"
import MentorNote from "@/components/MentorNote"
import styles from "./search.module.css"

export const metadata:Metadata={title:"Поиск по сайту",description:"Поиск разделов, статей и уроков академии.",robots:{index:false,follow:true}}
export const dynamic="force-dynamic"

export default async function SearchPage({searchParams}:{searchParams:Promise<{q?:string;kind?:string}>}) {
  const params=await searchParams
  const q=(params.q||"").trim().slice(0,100)
  const kinds=["Все","Раздел","Урок","Статья"]
  const kind=kinds.includes(params.kind||"")?params.kind!:"Все"
  const entries:SearchEntry[]=[...sitePages]
  if(q.length>=2) {
    for(const track of catalog)for(const lesson of track.lessons) {
      entries.push({title:lesson.title,href:"/academy?lesson="+encodeURIComponent(lesson.id),
        description:track.title+" · "+lesson.referenceLabels.join(" · ")+" · "+lesson.body.join(" "),kind:"Урок"})
    }
    try {
      const posts=await loadPosts()
      for(const post of posts) {
        const body=plain(post.html)
        entries.push({title:post.title||body.slice(0,70)||"Статья "+post.id,
          href:"/blog/"+post.id,description:body,kind:"Статья"})
      }
    } catch { /* The static sections and lessons remain searchable if posts are unavailable. */ }
  }
  const found=q.length>=2?searchSite(entries,q,kind):{total:0,results:[]}
  return <><Sprite/><Header base="/"/><main className={styles.main}>
    <h1>Поиск по сайту</h1>
    <p>Найди раздел, статью или урок академии.</p>
    {!q && <MentorNote pose="encouragement">Введи тему или слово из Писания, чтобы найти материалы.</MentorNote>}
    <form method="get" action="/search" className={styles.form}>
      <label>Что ищем<input type="search" name="q" defaultValue={q} maxLength={100} minLength={2} placeholder="Например, усыновление" required/></label>
      <label>Категория<select name="kind" defaultValue={kind}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label>
      <button type="submit">Найти</button>
    </form>
    <p><a href="/bible-search">Искать стих в Библии →</a></p>
    {q.length>=2&&<section aria-label="Результаты поиска">
      <h2>Результаты · {found.total}</h2>
      {!found.total&&<p>Ничего не найдено. Попробуй другое слово или категорию.</p>}
      <ol className={styles.results}>{found.results.map((r,i)=><li key={r.href+":"+i}>
        <small>{r.kind}</small><h3><a href={r.href}>{r.title}</a></h3>
        <p>{searchExcerpt(r.description,q)}</p>
      </li>)}</ol>
      {found.total>found.results.length&&<p>Показаны первые {found.results.length}. Уточни запрос, чтобы сузить список.</p>}
    </section>}
  </main><Footer base="/"/></>
}
