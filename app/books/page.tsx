import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import BooksShelf from "@/components/BooksShelf"
import { getBooks } from "@/lib/books"

export const revalidate = 60
export const metadata: Metadata = { title: "Книги", description: "Книги для чтения: открывайте прямо на сайте или скачивайте", alternates: { canonical: "/books" } }

export default async function Books() {
  const books = await getBooks()
  return (
    <>
      <Sprite />
      <Header base="/" />
      <main>
        <section className="blog">
          <div className="container">
            <div className="sec-head reveal">
              <div>
                <h1 className="sec-title">Книги<span className="dot">.</span></h1>
                <p>Нажмите на книгу, чтобы читать прямо на сайте</p>
              </div>
            </div>
            {books.length ? <BooksShelf books={books} /> : <p className="posts-empty">Пока нет книг.</p>}
          </div>
        </section>
      </main>
      <Footer base="/" />
      <MainScript />
    </>
  )
}
