import InteractiveBook from "@/components/InteractiveBook"
import RelatedMaterials from "@/components/RelatedMaterials"
import RelatedTopics from "@/components/RelatedTopics"
import { ReadingTracker } from "@/components/ReadingHistory"
import { MaterialActions } from "@/components/MinistryTools"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { BookReadButton, BookPreviewButton } from "@/components/BooksShelf"
import DownloadMenu from "@/components/DownloadMenu"
import { getBooks } from "@/lib/books"

export const revalidate = 60

async function findBook(id: string) {
  if (!/^[A-Za-z0-9_-]{1,120}$/.test(id)) return null
  return (await getBooks()).find(b => b.id === id) ?? null
}

export async function generateMetadata({params}: {params: Promise<{id: string}>}): Promise<Metadata> {
  const book = await findBook((await params).id)
  if (!book) return {title: "Книга не найдена", robots: {index: false}}
  const description = book.description?.slice(0, 160) || "Читайте книгу на сайте «Христос в тебе»."
  return {title: book.title, description, alternates: {canonical: "/books/" + encodeURIComponent(book.id)},
    openGraph: {title: book.title, description, type: "website", ...(book.cover ? {images: [book.cover.url]} : {})}}
}

export default async function BookPage({params}: {params: Promise<{id: string}>}) {
  const book = await findBook((await params).id)
  if (!book) notFound()
  return <><ReadingTracker href={"/books/"+book.id} title={book.title}/><Sprite/><Header base="/"/><main><section className="blog"><div className="container">
    <a className="textlink" href="/books">← Все книги</a>
    <article className="story__card" style={{marginTop:20,padding:"clamp(20px,4vw,36px)",display:"grid",gap:16}}>
      <div className="book-detail-heading">
        <div className="book-detail-cover">{book.cover ? <img src={book.cover.url} alt="" /> : <span aria-hidden="true">✝</span>}</div>
        <div><p className="label">Библиотека служения</p><h1>{book.title}</h1>
          <div className="chips">{[...new Set(book.files.map(f=>f.format.toUpperCase()))].map(f=><span className="chip" key={f}>{f}</span>)}</div>
        </div>
      </div>
      {book.author && <p>Автор · {book.author}</p>}
      <InteractiveBook title={book.title} cover={book.cover?.url}/>
      {book.description && <p style={{whiteSpace:"pre-wrap",lineHeight:1.6}}>{book.description}</p>}
      <div className="chips" style={{display:"flex",flexWrap:"wrap",gap:12,alignItems:"center"}}>
        <BookReadButton book={book}/><BookPreviewButton book={book}/><DownloadMenu book={book} className="book__dlb" up={false}/>
      </div>
      <RelatedMaterials href={"/books/"+book.id} text={book.title+" "+book.description}/>
      <RelatedTopics text={book.title+" "+book.description}/>
      <MaterialActions href={"/books/"+book.id} title={book.title}/>
    </article>
  </div></section></main><Footer base="/"/><MainScript/></>
}
