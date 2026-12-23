import Link from "next/link"
import type { Book } from "@/lib/book-types"
import styles from "./BooksShowcase.module.css"

export default function BooksShowcase({ books }: { books: Book[] }) {
  return <section className={styles.section} id="home-books" aria-labelledby="home-books-title">
    <div className="container">
      <div className={styles.heading}>
        <div><p className={styles.eyebrow}>Библиотека служения</p>
          <h2 id="home-books-title">Книги<span className="dot">.</span></h2>
          <p>Книги и материалы для чтения и размышления.</p>
        </div>
        <Link className="btn btn--dark" href="/books">Вся библиотека →</Link>
      </div>
      {books.length > 0 ? <div className={styles.grid}>
        {books.slice(0, 3).map((book, index) => <Link key={book.id} href={'/books/' + encodeURIComponent(book.id)} className={styles.card}>
          <div className={styles.cover}>
            {book.cover?.url ? <img src={book.cover.url} alt="" loading="lazy" /> :
              <div className={styles.placeholder} data-color={index % 3} aria-hidden="true"><span>✝</span><i /></div>}
          </div>
          <div className={styles.info}>
            <span className={styles.format}>{[...new Set(book.files.map(f => f.format.toUpperCase()))].join(" · ")}</span>
            <h3>{book.title}</h3>
            {book.author && <p>{book.author}</p>}
            <span className={styles.read}>О книге →</span>
          </div>
        </Link>)}
      </div> : <div className={styles.empty}>
        <div className={styles.ornament} aria-hidden="true">✝</div>
        <div><h3>Открыть библиотеку</h3><p>Все доступные книги и материалы собраны в одном разделе.</p></div>
      </div>}
    </div>
  </section>
}
