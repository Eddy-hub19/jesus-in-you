"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import type { Book } from "@/lib/book-types"
import DownloadMenu from "./DownloadMenu"

const BookReader = dynamic(() => import("./BookReader"), { ssr: false })
const mb = (n: number) => (n ? `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0).replace(".", ",")} МБ` : "")

export function BookReadButton({book}: {book: Book}) {
  const [open, setOpen] = useState(false)
  return <><button type="button" className="btn btn--dark" onClick={() => setOpen(true)}>Читать на сайте →</button>{open && <BookReader book={book} onClose={() => setOpen(false)} />}</>
}

export function BookPreviewButton({book}: {book:Book}) {
  const [open,setOpen]=useState(false)
  return <><button type="button" className="chip chip--sky" onClick={()=>setOpen(true)}>Посмотреть фрагмент →</button>
    {open && <BookReader book={book} preview onClose={()=>setOpen(false)}/>}</>
}

export default function BooksShelf({ books }: { books: Book[] }) {
  const [open, setOpen] = useState<Book | null>(null)
  return (
    <>
      <ul className="books">
        {books.map((b) => (
          <li key={b.id} className="book-wrap">
            <button type="button" className="book" onClick={() => setOpen(b)} aria-label={`Читать: ${b.title}`}>
              <span className="book__cover">
                {b.cover ? <img src={b.cover.url} alt="" loading="lazy" /> : <span className="book__none" aria-hidden="true"><svg><use href="#i-doc" /></svg></span>}
              </span>
              <span className="book__info">
                <span className="book__fmt">{b.files.map((f) => f.format.toUpperCase()).join(" · ")}{b.files.length === 1 && b.files[0].size ? ` · ${mb(b.files[0].size)}` : ""}</span>
                <b className="book__title">{b.title}</b>
                {b.author && <span className="book__author">{b.author}</span>}
                {b.description && <span className="book__desc">{b.description}</span>}
                <span className="book__read">Читать <svg className="arr" aria-hidden="true"><use href="#i-arrow" /></svg></span>
              </span>
            </button>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,padding:"0 16px 14px",flexWrap:"wrap"}}>
              <a className="textlink" href={"/books/" + encodeURIComponent(b.id)}>Подробнее о книге →</a>
              <span><DownloadMenu book={b} className="book__dlb" /></span>
            </div>
          </li>
        ))}
      </ul>
      {open && <BookReader book={open} onClose={() => setOpen(null)} />}
    </>
  )
}
