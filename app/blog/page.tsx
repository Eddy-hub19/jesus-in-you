import BlogFeature from "@/components/BlogFeature"
import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { PostCard } from "@/components/Posts"
import { fmt, loadPosts, plain, type Post } from "@/lib/posts"
import { publishedWords } from "@/lib/daily-word"
import { authorOf, getPublishedTestimonies, TESTIMONY_PREFIX } from "@/lib/questions"
import { publicSermons } from "@/lib/public-sermons"
import { filterPublications, hasRevelationTag, publicationKinds, topicBySlug, topics, type Publication } from "@/lib/topics"
import { TopicFollow } from "@/components/TopicFollow"
import BlogCatalogFilters, { blogTypes, blogUrl, type BlogType } from "@/components/BlogCatalogFilters"
import { getBlogTheme } from "@/lib/sections"

export const revalidate = 60
export const metadata: Metadata = { title: "Блог", description: "Статьи и заметки о жизни с Богом", alternates: { canonical: "/blog", types: {"application/rss+xml":"/feed.xml?type=blog"} } }

const PER = 12
type Params = {page?:string;q?:string;type?:string;view?:string;kind?:string;topic?:string;source?:string}
const short=(s:string,n=180)=>s.replace(/\s+/g," ").trim().slice(0,n)
const feedHref=(kind:string,query:string,topic:string,page=1)=>{
  const p=new URLSearchParams({view:"feed"})
  if(kind!=="all")p.set("kind",kind)
  if(query)p.set("q",query)
  if(topic)p.set("topic",topic)
  if(page>1)p.set("page",String(page))
  return "/blog?"+p.toString()
}
const kindLabels={article:"Статья",revelation:"Откровение",word:"Слово дня",sermon:"Проповедь",testimony:"Свидетельство"} as const
const kindArt={article:"/img/daniil-white-2.webp",revelation:"/img/daniil-white-1.webp",word:"/img/daniil-white-2.webp",sermon:"/img/daniil-white-1.webp",testimony:"/img/daniil-white-1.webp"} as const
function postEntry(post:Post):Publication {
  const text=post.blocks?.flatMap(b=>b.t==="text"?[b.v]:[]).join(" ") || plain(post.html)
  const photo=post.media.find(m=>m.type==="photo"&&m.url)?.url
  return {href:"/blog/"+post.id,title:post.title||short(text,95)||"Публикация",kind:hasRevelationTag((post.title||"")+" "+text)?"revelation":"article",date:post.at,description:short(text),searchable:text,image:photo&&/^https:\/\//i.test(photo)?photo:undefined}
}
async function UnifiedFeed({posts,params}:{posts:Post[];params:Params}) {
  const kind=publicationKinds.find(([key])=>key===params.kind)?.[0]??"all"
  const query=typeof params.q==="string"?params.q.trim().slice(0,100):""
  const topic=topicBySlug(typeof params.topic==="string"?params.topic:"")
  const [sermons,testimonies]=await Promise.all([publicSermons(),getPublishedTestimonies()])
  const entries:Publication[]=[
    ...posts.filter(p=>!p.hidden&&Number.isSafeInteger(p.id)&&p.id>0).map(postEntry),
    ...publishedWords(90).map(w=>({href:"/word/"+w.date,title:w.title,kind:"word" as const,date:w.date+"T00:00:00+01:00",description:short(w.verse+" — "+w.reference),searchable:[w.verse,w.explanation,w.reference].join(" ")})),
    ...sermons.map(s=>({href:"/media/item/"+s.id,title:s.title,kind:"sermon" as const,date:s.created,description:short(s.description||s.sermon.scripture||s.notes),searchable:[s.description,s.notes,s.sermon.scripture,s.sermon.series].join(" ")})),
    ...testimonies.filter(t=>t.is_published&&t.question.startsWith(TESTIMONY_PREFIX)).map(t=>{const body=t.question.slice(TESTIMONY_PREFIX.length);return {href:"/community-testimonies#testimony-"+t.id,title:"Свидетельство о Божьей благости",kind:"testimony" as const,date:t.answered_at||t.created_at,description:short(body),searchable:body,author:authorOf(t)}}),
  ]
  const filtered=filterPublications(entries,kind,query,topic)
  const pages=Math.max(1,Math.ceil(filtered.length/PER)), page=Math.min(pages,Math.max(1,parseInt(params.page??"1",10)||1))
  return <section className="ci-publication-feed" aria-labelledby="publication-feed-title">
    <h2 id="publication-feed-title">Новые материалы</h2><p>Статьи, откровения, слово дня, проповеди и опубликованные свидетельства в одной ленте.</p>
    <form className="ci-feed-filter" action="/blog" method="get" role="search">
      <input type="hidden" name="view" value="feed"/>{kind!=="all"&&<input type="hidden" name="kind" value={kind}/>}
      <label>Поиск публикаций<input name="q" type="search" defaultValue={query} maxLength={100} placeholder="Например: благодать"/></label>
      <label>Библейская тема<select name="topic" defaultValue={topic?.slug??""}><option value="">Все темы</option>{topics.map(t=><option key={t.slug} value={t.slug}>{t.title}</option>)}</select></label>
      <button className="btn btn--dark" type="submit">Найти →</button>
    </form>
    <nav className="ci-feed-switch" aria-label="Рубрики ленты">{publicationKinds.map(([key,label])=><a key={key} href={feedHref(key,query,topic?.slug??"")} aria-current={key===kind?"page":undefined}>{label}</a>)}</nav>
    {topic?<div className="ci-feed-follow"><TopicFollow slug={topic.slug}/><a className="textlink" href={"/topics/"+topic.slug}>Все материалы темы →</a></div>:<p><a className="textlink" href="/topics">Выбрать темы для подписки →</a></p>}
    <p role="status">{filtered.length?`Найдено материалов: ${filtered.length}`:"Пока нет материалов по выбранным условиям."} {(kind!=="all"||query||topic)&&<a className="textlink" href={feedHref("all","","")}>Сбросить фильтры</a>}</p>
    <div className="ci-feed-grid">{filtered.slice((page-1)*PER,page*PER).map(item=><article className="ci-feed-card" data-kind={item.kind} key={item.href}>
      <div className="ci-feed-art"><img src={item.image||kindArt[item.kind]} alt="" width="150" height="120" loading="lazy" data-cover={!!item.image}/></div>
      <div className="ci-feed-copy"><p className="ci-feed-meta"><span>{kindLabels[item.kind]}</span><time dateTime={item.date}>{fmt(item.date)}</time></p><h3><a href={item.href}>{item.title}</a></h3>{item.author&&<small>{item.author}</small>}{item.description&&<p>{item.description}{item.description.length===180?"…":""}</p>}<a className="textlink" href={item.href}>Открыть материал →</a></div>
    </article>)}</div>
    {pages>1&&<nav className="pager" aria-label="Страницы ленты">{page>1?<a className="textlink" href={feedHref(kind,query,topic?.slug??"",page-1)}>← Назад</a>:<span/>}<span>{page} / {pages}</span>{page<pages?<a className="textlink" href={feedHref(kind,query,topic?.slug??"",page+1)}>Дальше →</a>:<span/>}</nav>}
    <p className="ci-feed-foot"><a className="textlink" href="/word">Архив слова дня →</a> · <a className="textlink" href="/feeds">RSS статей и проповедей →</a></p>
  </section>
}

export default async function Blog({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams
  const source=params.source==="telegram"?"telegram":undefined
  const all = (await loadPosts()).filter(post=>!source||post.source===source)
  const feed=params.view==="feed"&&!source
  const theme = feed ? "plain" : await getBlogTheme()
  const type: BlogType = blogTypes.find(([key]) => key === params.type)?.[0] ?? "all"
  const query = (typeof params.q==="string"?params.q:"").trim().slice(0, 100)
  const normalize = (s: string) => s.toLocaleLowerCase("ru").replace(/ё/g, "е")
  const words = normalize(query).split(/\s+/).filter(Boolean)
  const filtered = all.filter(post => {
    const media = post.media.filter(m => m.url)
    const matchesType = type === "all" || (type === "text" ? media.length === 0 : media.some(m => m.type === type))
    const text = normalize((post.title ?? "") + " " + plain(post.html))
    return matchesType && words.every(word => text.includes(word))
  })
  const pages = Math.max(1, Math.ceil(filtered.length / PER))
  const page = Math.min(pages, Math.max(1, parseInt(params.page ?? "1", 10) || 1))
  const list = filtered.slice((page - 1) * PER, page * PER)
  const featured = page === 1 && type === "all" && !query ? list[0] : undefined
  const cards = featured ? list.slice(1) : list
  return (
    <>
      <Sprite />
      <Header base="/" />
      <main>
        <section className="blog">
          <div className="container">
            <div className="sec-head reveal">
              <div>
                <h1 className="sec-title">{source?"Telegram-блог":"Блог"}<span className="dot">.</span></h1>
                <p>{source?"Опубликованные посты из Telegram":"Статьи и заметки о жизни с Богом"}</p>
              </div>
            </div>
            <nav className="ci-feed-switch ci-feed-views" aria-label="Вид публикаций"><a href="/blog?view=feed" aria-current={feed?"page":undefined}>Общая лента</a><a href="/blog" aria-current={!feed&&!source?"page":undefined}>Статьи блога</a><a href="/blog?source=telegram" aria-current={source?"page":undefined}>Telegram-блог</a></nav>
            {feed?<UnifiedFeed posts={all} params={params}/>:<>
            <p><a className="textlink" href="/feeds">Подписаться через RSS →</a></p>
            <BlogCatalogFilters type={type} query={query} source={source} />
            {(query || type !== "all") && <p role="status">Найдено материалов: {filtered.length}</p>}
            {featured && <BlogFeature post={featured}/>}
            {cards.length ? (
              <div className="posts">
                {cards.map((p) => (
                  <PostCard p={p} theme={theme} key={p.id} />
                ))}
              </div>
            ) : !featured && (
              <p className="posts-empty">{query || type !== "all" ? "По вашему запросу ничего не найдено." : "Пока нет статей."}</p>
            )}
            {pages > 1 && (
              <nav className="pager" aria-label="Страницы">
                {page > 1 ? <a className="textlink" href={blogUrl(type, query, page - 1, source)}>← Назад</a> : <span />}
                <span>{page} / {pages}</span>
                {page < pages ? <a className="textlink" href={blogUrl(type, query, page + 1, source)}>Дальше →</a> : <span />}
              </nav>
            )}
            </>}
          </div>
        </section>
      </main>
      <Footer base="/" />
      <MainScript />
    </>
  )
}
