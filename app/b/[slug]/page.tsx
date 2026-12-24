import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { isBlockStoragePath } from "@/lib/download-path"
import ArticleDownload from "@/components/ArticleDownload"
import CardArt from "@/components/CardArt"
import { getCards } from "@/lib/cards"
import { mdToHtml } from "@/lib/md"
import { plain } from "@/lib/posts"

export const revalidate = 60

const load = async (slug: string) => (await getCards()).find((c) => c.slug === slug && c.content?.length)

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await load((await params).slug)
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

export default async function BlockPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = await load((await params).slug)
  if (!c) notFound()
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
