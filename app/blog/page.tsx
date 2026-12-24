import BlogFeature from "@/components/BlogFeature"
import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { PostCard } from "@/components/Posts"
import { loadPosts, plain } from "@/lib/posts"
import BlogCatalogFilters, { blogTypes, blogUrl, type BlogType } from "@/components/BlogCatalogFilters"
import { getBlogTheme } from "@/lib/sections"

export const revalidate = 60
export const metadata: Metadata = { title: "Блог", description: "Статьи и заметки о жизни с Богом", alternates: { canonical: "/blog", types: {"application/rss+xml":"/feed.xml?type=blog"} } }

const PER = 12

export default async function Blog({ searchParams }: { searchParams: Promise<{ page?: string; q?: string; type?: string }> }) {
  const all = await loadPosts()
  const theme = await getBlogTheme()
  const params = await searchParams
  const type: BlogType = blogTypes.find(([key]) => key === params.type)?.[0] ?? "all"
  const query = (params.q ?? "").trim().slice(0, 100)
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
                <h1 className="sec-title">Блог<span className="dot">.</span></h1>
                <p>Статьи и заметки о жизни с Богом</p>
              </div>
            </div>
            <p><a className="textlink" href="/feeds">Подписаться через RSS →</a></p>
            <BlogCatalogFilters type={type} query={query} />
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
                {page > 1 ? <a className="textlink" href={blogUrl(type, query, page - 1)}>← Назад</a> : <span />}
                <span>{page} / {pages}</span>
                {page < pages ? <a className="textlink" href={blogUrl(type, query, page + 1)}>Дальше →</a> : <span />}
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
