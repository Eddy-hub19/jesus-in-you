import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { isBlockStoragePath } from "@/lib/download-path"
import ArticleDownload from "@/components/ArticleDownload"
import CardArt from "@/components/CardArt"
import { getCards } from "@/lib/cards"
import { mdToHtml } from "@/lib/md"
import { plain, loadPosts } from "@/lib/posts"
import { PostCard } from "@/components/Posts"
import { getBlogTheme } from "@/lib/sections"
import { hasRevelationTag, matchesTopic, topicBySlug, topics } from "@/lib/topics"

export const revalidate = 60

const load = async (slug: string) => (await getCards()).find((c) => c.slug === slug && c.content?.length)

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug
  if (slug === "zhizn-s-bogom") return { title: "Мой путь с Богом", alternates: { canonical: "/about" } }
  const c = await load(slug)
  if (!c) return { title: "Страница не найдена" }
  const text = plain(c.content!.flatMap((b) => (b.t === "text" ? [mdToHtml(b.v)] : [])).join(" "))
  const description = text.slice(0, 160) || c.text || undefined
  const img = c.content!.find((b) => b.t === "img")
  const image = img && img.t === "img" ? img.url : "/img/post-placeholder.png"
  return {
    title: c.title,
    alternates: { canonical: `/b/${c.slug}` },
    description,
    openGraph: { type: "article", title: c.title, description, images: [image] },
    twitter: { card: "summary_large_image", title: c.title, description, images: [image] },
  }
}

export default async function BlockPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ topic?: string; q?: string; page?: string }> }) {
  const slug = (await params).slug
  if (slug === "zhizn-s-bogom") redirect("/about#personal-experience")
  const c = await load(slug)
  if (!c) notFound()
  const isRevelations=c.slug==="otkroveniya"
  const filters=await searchParams
  const selected=topicBySlug(filters.topic??"")
  const query=(filters.q??"").trim().slice(0,100)
  const [all,theme]=isRevelations?await Promise.all([loadPosts(),getBlogTheme()]):[[], "plain" as const]
  const revelations=all.filter(p=>!p.hidden&&hasRevelationTag((p.title||"")+" "+plain(p.html)))
  const related=revelations.filter(p=>{
    const text=(p.title||"")+" "+plain(p.html)
    return (!selected||matchesTopic(text,selected))&&query.toLocaleLowerCase("ru").split(/\s+/).every(w=>text.toLocaleLowerCase("ru").includes(w))
  })
  const totalPages=Math.max(1,Math.ceil(related.length/12)),page=Math.min(totalPages,Math.max(1,parseInt(filters.page??"1",10)||1))
  const link=(slug?:string,n=1)=>{const u=new URLSearchParams();if(slug)u.set("topic",slug);if(query)u.set("q",query);if(n>1)u.set("page",String(n));return "/b/otkroveniya"+(u.size?"?"+u.toString():"")}
  return (
    <>
      <Sprite />
      <Header base="/" />
      <main className="topic-page">
        <section className="blog">
          <div className="container">
            <article className="article">
              <a className="textlink" href="/">← На главную</a>
              <header className="topic-banner">
                <div className="topic-banner__art" aria-hidden="true"><CardArt kind={c.art} img={c.artImg?.url} /></div>
                <div className="topic-banner__text"><h1>{c.title}</h1></div>
              </header>
              <div className="home-ornament topic-ornament" aria-hidden="true"><span /></div>
              {isRevelations&&<section className="ci-revelations" aria-labelledby="revelation-posts-title">
                <h2 id="revelation-posts-title">Публикации</h2>
                <p>Размышления над Писанием, личные откровения и практическое применение.</p>
                <form action="/b/otkroveniya" method="get" className="ci-navigation-search" role="search">
                  <label htmlFor="revelation-query" className="sr-only">Поиск публикаций</label>
                  <input id="revelation-query" name="q" type="search" defaultValue={query} placeholder="Найти публикацию" maxLength={100}/>
                  {selected&&<input type="hidden" name="topic" value={selected.slug}/>}
                  <button className="btn btn--dark" type="submit">Найти</button>
                </form>
                <nav aria-label="Библейские темы публикаций" className="ci-revelation-topics">
                  <a className={selected?"chip":"chip chip--sage"} href={link()} aria-current={!selected?"page":undefined}>Все темы</a>
                  {topics.map(t=><a key={t.slug} className={selected?.slug===t.slug?"chip chip--sage":"chip"} href={link(t.slug)} aria-current={selected?.slug===t.slug?"page":undefined}>{t.title}</a>)}
                </nav>
                <div className="ci-revelation-meta"><span>Публикаций: {related.length}</span>{selected&&<a className="textlink" href={"/topics/"+selected.slug}>Все материалы темы →</a>}<a className="textlink" href={"/feed.xml?type=revelations"+(selected?"&topic="+selected.slug:"")}>Подписаться RSS →</a></div>
                {related.length?<div className="posts">{related.slice((page-1)*12,page*12).map(p=><PostCard p={p} theme={theme} key={p.id}/>)}</div>:<p>{selected||query?"По этому запросу пока нет публикаций.":"Новые публикации появятся здесь. Ниже сохранены исходные материалы раздела."}</p>}
                {totalPages>1&&<nav className="pager" aria-label="Страницы публикаций">{page>1?<a href={link(selected?.slug,page-1)}>← Назад</a>:<span/>}<span>{page} / {totalPages}</span>{page<totalPages?<a href={link(selected?.slug,page+1)}>Дальше →</a>:<span/>}</nav>}
                <h2 className="ci-revelation-original">Ранее опубликованные материалы</h2>
              </section>}
              {c.content!.map((b, i) =>
                b.t === "img" ? (
                  <figure key={i}><img className="article__img" src={b.url} alt="" loading="lazy"/>
                    {isBlockStoragePath(b.path)&&<figcaption><a className="textlink" href={`/api/download/block/${c.slug}/${i}`} download>Скачать фото ↓</a></figcaption>}
                  </figure>
                ) : (
                  <div key={i} className="prose article__prose" dangerouslySetInnerHTML={{ __html: mdToHtml(b.v) }} />
                ),
              )}
              <div className="post__links">
                <a className="textlink" href="/">← На главную</a>
              </div>
            <ArticleDownload title={c.title} text={c.content!.flatMap(b=>b.t==="text"?[b.v]:[]).join("\n\n")}/>
            </article>
          </div>
        </section>
      </main>
      <Footer base="/" />
      <MainScript />
    </>
  )
}
