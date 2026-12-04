"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"

type Slide = { id: number; who: string; date: string; q: string; aHtml: string }

function Card({ s, onOpen }: { s: Slide; onOpen: (s: Slide) => void }) {
  const a = useRef<HTMLDivElement>(null)
  const [long, setLong] = useState(false)
  // «Открыть ответ» только если ответ не поместился в карточку
  useLayoutEffect(() => {
    const el = a.current
    if (el) setLong(el.scrollHeight > el.clientHeight + 2)
  }, [s.aHtml])
  return (
    <article className="qa__slide">
      <p className="qa__who"><span className="qa__ava" aria-hidden="true">{s.who.trim().charAt(0).toUpperCase()}</span><b>{s.who}</b><time>{s.date}</time></p>
      <h3 className="qa__q">{s.q}</h3>
      <div className="qa__ans">
        <span className="qa__label">Ответ:</span>
        <div ref={a} className={`qa__a prose${long ? " is-fade" : ""}`} dangerouslySetInnerHTML={{ __html: s.aHtml }} />
      </div>
      {long && <button type="button" className="btn btn--outline qa__open" onClick={() => onOpen(s)}>Открыть ответ</button>}
    </article>
  )
}

// Слайдер без библиотек: горизонтальная прокрутка со «залипанием», стрелки и точки.
export default function QaSlider({ items }: { items: Slide[] }) {
  const track = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ start: true, end: false, i: 0 })
  const [open, setOpen] = useState<Slide | null>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const step = () => {
    const el = track.current
    const first = el?.firstElementChild as HTMLElement | null
    return first ? first.offsetWidth + 16 : (el?.clientWidth ?? 1)
  }
  const update = () => {
    const el = track.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setPos({ start: el.scrollLeft < 4, end: el.scrollLeft >= max - 4, i: Math.round(el.scrollLeft / step()) })
  }
  useEffect(() => {
    update()
    addEventListener("resize", update)
    return () => removeEventListener("resize", update)
  }, [items]) // eslint-disable-line react-hooks/exhaustive-deps

  // Перетаскивание мышью (палец на телефоне листает штатной прокруткой). После отпускания слайдер доезжает до ближайшего ответа.
  const drag = useRef<{ x: number; left: number; i0: number; moved: boolean } | null>(null)
  const swallow = useRef(false) // после перетаскивания гасим случайный клик
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as HTMLElement).closest("button,a")) return
    const el = track.current!
    drag.current = { x: e.clientX, left: el.scrollLeft, i0: Math.round(el.scrollLeft / step()), moved: false }
    el.classList.add("is-drag")
    e.preventDefault() // не начинаем выделение текста
  }
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 4) { d.moved = true; track.current?.setPointerCapture(e.pointerId) }
    if (d.moved) track.current!.scrollLeft = d.left - dx
  }
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    const el = track.current!
    el.classList.remove("is-drag")
    if (!d.moved) return
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
    swallow.current = true
    setTimeout(() => { swallow.current = false }, 0)
    const dx = e.clientX - d.x
    const max = Math.max(0, items.length - 1)
    const i = Math.min(max, Math.max(0, dx < -40 ? d.i0 + 1 : dx > 40 ? d.i0 - 1 : d.i0))
    go(i)
  }

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches
  const go = (i: number) => track.current?.scrollTo({ left: i * step(), behavior: calm() ? "auto" : "smooth" })
  const by = (d: number) => track.current?.scrollBy({ left: d * step(), behavior: calm() ? "auto" : "smooth" })

  return (
    <div className="qa__slider reveal" role="region" aria-roledescription="слайдер" aria-label="Вопросы и ответы">
      <div className="qa__track" ref={track} onScroll={update} tabIndex={0} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onClickCapture={(e) => { if (swallow.current) { e.preventDefault(); e.stopPropagation() } }}>
        {items.map((s) => <Card s={s} key={s.id} onOpen={setOpen} />)}
      </div>
      {items.length > 1 && (
        <div className="qa__nav">
          <button type="button" className="go" onClick={() => by(-1)} disabled={pos.start} aria-label="Предыдущий ответ">
            <svg viewBox="0 0 24 24" aria-hidden="true" style={{ transform: "scaleX(-1)" }}><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="qa__dots" role="group" aria-label="Выбор ответа">
            {items.map((s, i) => <button type="button" key={s.id} className={i === pos.i ? "is-on" : ""} onClick={() => go(i)} aria-label={`Ответ ${i + 1}`} aria-current={i === pos.i} />)}
          </div>
          <button type="button" className="go" onClick={() => by(1)} disabled={pos.end} aria-label="Следующий ответ">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      )}

      <dialog ref={dlg} className="qa-dlg" onClose={() => setOpen(null)} onClick={(e) => { if (e.target === dlg.current) setOpen(null) }} aria-label="Полный ответ">
        {open && (
          <div className="qa-dlg__in">
            <div className="qa-dlg__top">
              <p className="qa__who"><span className="qa__ava" aria-hidden="true">{open.who.trim().charAt(0).toUpperCase()}</span><b>{open.who}</b><time>{open.date}</time></p>
              <button type="button" className="qz-x" onClick={() => setOpen(null)} aria-label="Закрыть">✕</button>
            </div>
            <h3 className="qa-dlg__q">{open.q}</h3>
            <div className="qa__ans qa__ans--big">
              <span className="qa__label">Ответ:</span>
              <div className="qa-dlg__a prose" dangerouslySetInnerHTML={{ __html: open.aHtml }} />
            </div>
            <button type="button" className="btn btn--outline" onClick={() => setOpen(null)}>Закрыть</button>
          </div>
        )}
      </dialog>
    </div>
  )
}
