import ReadingExperience from "@/components/ReadingExperience"
import { isPostStoragePath } from "@/lib/download-path"
import RelatedMaterials from "@/components/RelatedMaterials"
import RelatedTopics from "@/components/RelatedTopics"
import { ReadingTracker } from "@/components/ReadingHistory"
import { MaterialActions } from "@/components/MinistryTools"
import PostMediaText from "@/components/PostMediaText"
import MentorNote from "@/components/MentorNote"
import ArticleDownload from "@/components/ArticleDownload"
import QuoteCardMaker from "@/components/QuoteCardMaker"
import ReadingProgress from "@/components/ReadingProgress"
import RelatedArticles from "@/components/RelatedArticles"
import { relatedPosts } from "@/lib/related-posts"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { SITE_URL } from "@/lib/site"
import { fmt, getPost, loadPosts, plain, type Media, type Post } from "@/lib/posts"

export const revalidate = 60

const load = async (id: string) => (/^\d{1,15}$/.test(id) ? getPost(Number(id)) : null)

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await load((await params).id)
  if (!p) return { title: "Пост не найден" }
  const text = plain(p.html)
  const title = p.title || (text.length > 60 ? text.slice(0, 57) + "…" : text) || "Пост"
  const description = text.slice(0, 160) || undefined
  const img = p.media.find((m) => m.type === "photo" && m.url)?.url ?? "/img/post-placeholder.png"
  return {
    title,
    alternates: { canonical: `/blog/${p.id}` },
    description,
    openGraph: { type: "article", title, description, ...(img ? { images: [img] } : {}) },
    twitter: { card: "summary_large_image", title, description, ...(img ? { images: [img] } : {}) },
  }
}

const Item = ({ m }: { m: Media }) =>
  m.type === "video" ? <video src={m.url!} controls preload="metadata" playsInline /> : <img src={m.url!} alt="" loading="lazy" width={m.width} height={m.height} />

function Body({ p }: { p: Post }) {
  if (p.blocks)
    return (
      <>
        {p.blocks.map((b, i) =>
          b.t === "img" ? (
            <figure key={i}><img className="article__img" src={b.url} alt="" loading="lazy" />
              {isPostStoragePath(b.path)&&<figcaption><a className="textlink" href={`/api/download/post/${p.id}/${i}`} download>Скачать фото ↓</a></figcaption>}
            </figure>
          ) : (
            <PostMediaText key={i} text={b.v} />
          ),
        )}
      </>
    )
  const ready = p.media.map((m,index)=>({m,index})).filter(({m}) => m.url)
  return (
    <>
      {ready.length > 0 && (
        <div className="article__gallery">
          {ready.map(({m,index}) => (
            <figure key={index}><Item m={m}/>{m.path&&isPostStoragePath(m.path)&&<figcaption>
              <a className="textlink" href={`/api/download/post/${p.id}/${index}`} download>Скачать файл ↓</a>
            </figcaption>}</figure>
          ))}
        </div>
      )}
      {p.html && <div className="post__text post__text--full" dangerouslySetInnerHTML={{ __html: p.html }} />}
      {p.media.length > ready.length && p.url && (
        <a className="btn btn--outline" href={p.url} target="_blank" rel="noopener noreferrer">Смотреть в Telegram</a>
      )}
    </>
  )
}

export default async function BlogPost({ params }: { params: Promise<{ id: string }> }) {
  const p = await load((await params).id)
  if (!p) notFound()
  const related = relatedPosts(p, await loadPosts().catch(() => []))
  const text = p.blocks ? p.blocks.filter(b => b.t === "text").map(b => b.v).join(" ") : plain(p.html)
  const minutes = Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 180))
  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title || plain(p.html).slice(0, 110),
    datePublished: p.at,
    inLanguage: "ru-RU",
    mainEntityOfPage: `${SITE_URL}/blog/${p.id}`,
    author: { "@type": "Organization", name: "Христос в тебе" },
    publisher: { "@type": "Organization", name: "Христос в тебе", logo: { "@type": "ImageObject", url: `${SITE_URL}/img/logo-heart.png` } },
    ...(p.media.find((m) => m.type === "photo" && m.url) ? { image: p.media.find((m) => m.type === "photo" && m.url)!.url } : {}),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <ReadingTracker href={"/blog/"+p.id} title={p.title || plain(p.html).slice(0,80) || "Статья"}/>
      <Sprite />
      <ReadingProgress />
      <Header base="/" />
      <main>
        <section className="blog">
          <div className="container">
            <article className="article article--journal" id="reading-article">
              <a className="textlink" href="/blog">← Все статьи</a>
              <time dateTime={p.at}>{fmt(p.at)} · примерно {minutes} мин чтения</time>
              {p.title && <h1>{p.title}</h1>}
              <MentorNote pose="reading">Читайте статью в удобном темпе. Её можно сохранить для дальнейшего изучения.</MentorNote>
              <ReadingExperience href={"/blog/"+p.id} showProgress={false}><Body p={p} /></ReadingExperience>
              <RelatedMaterials href={"/blog/"+p.id} text={(p.title || "")+" "+plain(p.html)}/>
              <RelatedTopics text={(p.title || "")+" "+plain(p.html)}/>
              <MaterialActions href={"/blog/"+p.id} title={p.title || plain(p.html).slice(0,80) || "Статья"} />
              <ArticleDownload title={p.title || plain(p.html).slice(0,80) || "Статья"} text={p.blocks ? p.blocks.filter(b=>b.t==="text").map(b=>b.v).join("\n\n") : plain(p.html)} />
              <QuoteCardMaker title={p.title || "Статья"} text={p.blocks ? p.blocks.filter(b=>b.t==="text").map(b=>b.v).join("\n\n") : plain(p.html)}/>
              <div className="post__links">
                {p.url && (
                  <a className="textlink" href={p.url} target="_blank" rel="noopener noreferrer">
                    Читать в Telegram <span aria-hidden="true">→</span>
                  </a>
                )}
                <a className="textlink" href="/blog">← Все статьи</a>
              </div>
            </article>
            <RelatedArticles {...related} />
          </div>
        </section>
      </main>
      <Footer base="/" />
      <MainScript />
    </>
  )
}
