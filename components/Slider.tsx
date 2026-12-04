"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

// Универсальный слайдер без библиотек: горизонтальная прокрутка со «залипанием», перетаскивание мышью,
// свайп пальцем (штатная прокрутка), стрелки и точки. Показывает навигацию, только если карточки не помещаются.
export default function Slider({ children, label, trackClass = "" }: { children: ReactNode; label: string; trackClass?: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ start: true, end: true, i: 0, pages: 1 })

  const step = () => {
    const el = track.current
    const first = el?.firstElementChild as HTMLElement | null
    return first ? first.offsetWidth + 16 : (el?.clientWidth ?? 1)
  }
  const update = () => {
    const el = track.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const st = step()
    setPos({ start: el.scrollLeft < 4, end: el.scrollLeft >= max - 4, i: Math.round(el.scrollLeft / st), pages: max > 4 ? Math.round(max / st) + 1 : 1 })
  }
  useEffect(() => {
    update()
    addEventListener("resize", update)
    const t = setTimeout(update, 400) // после подгрузки шрифтов размеры могут чуть измениться
    return () => { removeEventListener("resize", update); clearTimeout(t) }
  }, [children]) // eslint-disable-line react-hooks/exhaustive-deps

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches
  const go = (i: number) => track.current?.scrollTo({ left: i * step(), behavior: calm() ? "auto" : "smooth" })
  const by = (d: number) => track.current?.scrollBy({ left: d * step(), behavior: calm() ? "auto" : "smooth" })

  // перетаскивание мышью; после отпускания доезжаем до ближайшей карточки, а случайный клик гасим
  const drag = useRef<{ x: number; left: number; i0: number; moved: boolean } | null>(null)
  const swallow = useRef(false)
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as HTMLElement).closest("button,input,textarea,select")) return
    const el = track.current!
    drag.current = { x: e.clientX, left: el.scrollLeft, i0: Math.round(el.scrollLeft / step()), moved: false }
    el.classList.add("is-drag")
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
    go(Math.min(pos.pages - 1, Math.max(0, dx < -40 ? d.i0 + 1 : dx > 40 ? d.i0 - 1 : d.i0)))
  }

  return (
    <div className="sl reveal" role="region" aria-roledescription="слайдер" aria-label={label}>
      <div
        className={`sl__track ${trackClass}`}
        ref={track}
        onScroll={update}
        tabIndex={0}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => { if (swallow.current) { e.preventDefault(); e.stopPropagation() } }}
      >
        {children}
      </div>
      {pos.pages > 1 && (
        <div className="qa__nav">
          <button type="button" className="go" onClick={() => by(-1)} disabled={pos.start} aria-label="Назад">
            <svg viewBox="0 0 24 24" aria-hidden="true" style={{ transform: "scaleX(-1)" }}><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="qa__dots" role="group" aria-label="Выбор карточки">
            {Array.from({ length: pos.pages }, (_, i) => <button type="button" key={i} className={i === pos.i ? "is-on" : ""} onClick={() => go(i)} aria-label={`Положение ${i + 1}`} aria-current={i === pos.i} />)}
          </div>
          <button type="button" className="go" onClick={() => by(1)} disabled={pos.end} aria-label="Вперёд">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      )}
    </div>
  )
}
