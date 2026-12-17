"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { Post } from "@/lib/posts"

const LONG = 1500 // длиннее этого (в символах) — «Читать полностью» ведёт на страницу поста

// Карточка поста: клик открывает окно с текстом. Очень длинный пост дополнительно получает «Читать полностью» на страницу поста.
export default function PostCardView({ p, date, theme = "plain" }: { p: Post; date: string; theme?: string }) {
  const ready = p.media.filter((m) => m.url)
  const missing = p.media.length > ready.length
  const shown = ready.slice(0, 4)
  const size = p.html.replace(/<[^>]+>/g, "").length
  const isLong = size > LONG && p.id > 0

  const text = useRef<HTMLDivElement>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  const [cut, setCut] = useState(false) // текст не поместился в карточку
  const [open, setOpen] = useState(false)
  useLayoutEffect(() => {
    const el = text.current
    if (el) setCut(el.scrollHeight > el.clientHeight + 2)
  }, [p.html])
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const photoOnly = shown.length > 0 && !p.html.replace(/<[^>]+>/g, "").trim() && !p.title // без текста — фото на весь блок
  const modal = !!(p.html || p.title) // любая карточка открывает окно с текстом
  const onClick = (e: React.MouseEvent) => {
    if (modal && !(e.target as HTMLElement).closest("a,button,video")) setOpen(true)
  }

  return (
    <article
      className={`post reveal${photoOnly ? " post--photo" : ""}${modal ? " post--open" : ""}${theme !== "plain" ? ` post--t-${theme}${theme !== "peach" ? " post--dark" : ""}` : ""}`}
      onClick={onClick}
      onKeyDown={(e) => { if (modal && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); setOpen(true) } }}
      {...(modal ? { role: "button", tabIndex: 0, "aria-label": "Открыть пост" } : {})}
    >
      {shown.length > 0 && (
        <div className={`post__media post__media--${shown.length > 1 ? 2 : 1}`}>
          {shown.map((m, i) =>
            m.type === "video" ? (
              <video key={i} src={m.url!} controls preload="metadata" playsInline />
            ) : (
              <img key={i} src={m.url!} alt="" loading="lazy" width={m.width} height={m.height} />
            ),
          )}
        </div>
      )}
      <div className="post__body">
        <time dateTime={p.at}>{date}</time>
        {p.title && <h3>{p.title}</h3>}
        {p.html && <div ref={text} className={`post__text${cut ? " is-fade" : ""}`} dangerouslySetInnerHTML={{ __html: p.html }} />}
        {p.url && missing && (
          <a className="btn btn--outline" href={p.url} target="_blank" rel="noopener noreferrer">
            Смотреть в Telegram
          </a>
        )}
        <div className="post__links">
          {isLong && cut && (
            <a className="textlink" href={`/blog/${p.id}`}>
              Читать полностью <span aria-hidden="true">→</span>
            </a>
          )}
          {p.url && (
            <a className="textlink textlink--sm" href={p.url} target="_blank" rel="noopener noreferrer">
              Читать в Telegram <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </div>

      {modal && (
        <dialog ref={dlg} className="qa-dlg" onClose={() => setOpen(false)} onClick={(e) => { e.stopPropagation(); if (e.target === dlg.current) setOpen(false) }} aria-label="Пост целиком">
          {open && (
            <div className="qa-dlg__in">
              <div className="qa-dlg__top">
                <time className="qa__who" dateTime={p.at}>{date}</time>
                <button type="button" className="qz-x" onClick={() => setOpen(false)} aria-label="Закрыть">✕</button>
              </div>
              {p.title && <h3 className="qa-dlg__q">{p.title}</h3>}
              <div className="post__text post__text--full" dangerouslySetInnerHTML={{ __html: p.html }} />
              <div className="post__links">
                <button type="button" className="btn btn--outline" onClick={() => setOpen(false)}>Закрыть</button>
                {isLong && <a className="textlink" href={`/blog/${p.id}`}>Читать полностью <span aria-hidden="true">→</span></a>}
                {p.url && <a className="textlink textlink--sm" href={p.url} target="_blank" rel="noopener noreferrer">Читать в Telegram <span aria-hidden="true">→</span></a>}
              </div>
            </div>
          )}
        </dialog>
      )}
    </article>
  )
}
