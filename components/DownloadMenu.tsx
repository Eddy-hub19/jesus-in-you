"use client"

import { useEffect, useRef, useState } from "react"
import { downloadUrl, type Book } from "@/lib/book-types"

const mb = (n: number) => (n ? `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0).replace(".", ",")} МБ` : "")

/** «Скачать»: если у книги один файл, обычная ссылка; если PDF и EPUB, маленькое меню выбора формата. */
export default function DownloadMenu({ book, className = "", up = true }: { book: Book; className?: string; up?: boolean }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener("pointerdown", down)
    return () => document.removeEventListener("pointerdown", down)
  }, [open])
  if (book.files.length === 1) {
    const f = book.files[0]
    return <a className={className} href={downloadUrl(book, f)} rel="noopener" aria-label={`Скачать ${f.format.toUpperCase()}: ${book.title}`}>Скачать</a>
  }
  return (
    <span className="dlm" ref={box} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); setOpen(false) } }}>
      <button type="button" className={className} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        Скачать
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {open && (
        <span className={`dlm__list${up ? " dlm__list--up" : ""}`} role="menu">
          {book.files.map((f) => (
            <a key={f.format} role="menuitem" href={downloadUrl(book, f)} rel="noopener" onClick={() => setOpen(false)}>
              <b>{f.format.toUpperCase()}</b><small>{mb(f.size)}</small>
            </a>
          ))}
        </span>
      )}
    </span>
  )
}
