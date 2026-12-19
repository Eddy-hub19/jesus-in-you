import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { PostCard } from "@/components/Posts"
import { loadPosts } from "@/lib/posts"
import { getBlogTheme } from "@/lib/sections"

export const revalidate = 60
export const metadata: Metadata = { title: "Блог", description: "Статьи и заметки о жизни с Богом", alternates: { canonical: "/blog" } }

const PER = 12

export default async function Blog({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const all = await loadPosts()
  const theme = await getBlogTheme()
  const pages = Math.max(1, Math.ceil(all.length / PER))
  const page = Math.min(pages, Math.max(1, parseInt((await searchParams).page ?? "1", 10) || 1))
  const list = all.slice((page - 1) * PER, page * PER)
  return (
    <>
      <Sprite />
      <Header base="/" />
      <main>
        <section className="blog">
          <div className="container">
            <div className="sec-head reveal">
              <div>
                <h1 className="sec-title">Блог<span className="dot">.</span></h1>
                <p>Статьи и заметки о жизни с Богом</p>
              </div>
            </div>
            {list.length ? (
              <div className="posts">
                {list.map((p) => (
                  <PostCard p={p} theme={theme} key={p.id} />
                ))}
              </div>
            ) : (
              <p className="posts-empty">Пока нет статей.</p>
            )}
            {pages > 1 && (
              <nav className="pager" aria-label="Страницы">
                {page > 1 ? <a className="textlink" href={`/blog?page=${page - 1}`}>← Назад</a> : <span />}
                <span>{page} / {pages}</span>
                {page < pages ? <a className="textlink" href={`/blog?page=${page + 1}`}>Дальше →</a> : <span />}
              </nav>
            )}
          </div>
        </section>
      </main>
      <Footer base="/" />
      <MainScript />
    </>
  )
}
