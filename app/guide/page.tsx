import { Footer,Header,MainScript,Sprite } from "@/components/Chrome"
import { topicCatalog } from "@/lib/topic-catalog"
import MagneticSubmit from "@/components/MagneticSubmit"
import IntentLink from "@/components/IntentLink"
import { conceptSearch } from "@/lib/concept-search.mjs"
import { searchExcerpt, type SearchEntry } from "@/lib/site-search.mjs"
import s from "@/components/Discovery.module.css"
import search from "@/app/search/search.module.css"

export const dynamic="force-dynamic"
export const metadata={title:"Помощник по материалам",robots:{index:false,follow:true}}
export default async function GuidePage({searchParams}:{searchParams:Promise<{q?:string}>}) {
  const q=((await searchParams).q||"").trim().slice(0,100)
  const catalog=q.length>=3 ? await topicCatalog().catch(()=>[]) : []
  const entries:SearchEntry[]=catalog.map(i=>({title:i.title,href:i.href,description:i.description,kind:i.kind}))
  const results=conceptSearch(entries,q,12).results
  return <><Sprite/><Header base="/"/><main className={s.shell}>
    <p className={s.eyebrow}>Библиотека служения</p><h1 className={s.title}>Помощник по материалам</h1>
    <p className={s.lead}>Опиши, что ищешь, своими словами. Помощник подберёт опубликованные материалы сайта и покажет источники.</p>
    <form method="get" action="/guide" className={search.form}>
      <label>Твой вопрос<input type="search" name="q" defaultValue={q} minLength={3} maxLength={100} required placeholder="Например, я боюсь мнения людей"/></label>
      <MagneticSubmit>Подобрать →</MagneticSubmit>
    </form>
    <p><small>Подбор работает по словам и тематическим связям. Описания взяты из материалов сайта.</small></p>
    {!q&&<section><h2>Примеры</h2><div className={s.nav}>{["Мне одиноко","Как молиться в трудное время","Что почитать о благодати"].map(v=><a key={v} className="chip" href={"/guide?q="+encodeURIComponent(v)}>{v} →</a>)}</div></section>}
    {q&&<section><h2>Подходящие материалы</h2>{results.length ? <div className={s.grid}>{results.map(i=><article className={s.card} key={i.href}>
      <span className={s.tag}>{i.kind}</span><h3><IntentLink className="textlink" href={i.href}>{i.title} →</IntentLink></h3><p>{searchExcerpt(i.description,q,220)}</p>
    </article>)}</div> : <p>Подходящих материалов не найдено. Попробуй другую формулировку или открой <a href="/topics">карту тем</a>.</p>}</section>}
    <p><a className="textlink" href="/visual-search">Поиск по цветам изображения →</a></p>
    <p><a className="textlink" href="/#connect-ministry">Связаться с Даниилом →</a></p>
  </main><Footer base="/"/><MainScript/></>
}
