"use client"

import { useEffect, useRef, useState } from "react"

// Картинки постов и статей открываются на весь экран (телефон и ПК).
// Один обработчик на документе: подходят <img> внутри .post__media и .article, кроме тех, что внутри ссылки.
const SEL = ".post__media img, .article img"

export default function Lightbox() {
  const dlg = useRef<HTMLDialogElement>(null)
  const [set, setSet] = useState<{ srcs: string[]; i: number } | null>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const img = (e.target as HTMLElement).closest?.("img") as HTMLImageElement | null
      if (!img || !img.matches(SEL) || img.closest("a,dialog")) return
      const box = img.closest(".post__media, .article") as HTMLElement
      const all = [...box.querySelectorAll<HTMLImageElement>("img")].filter((x) => x.currentSrc || x.src)
      const srcs = all.map((x) => x.currentSrc || x.src)
      e.preventDefault()
      e.stopPropagation() // не открываем окно поста под картинкой
      setSet({ srcs, i: Math.max(0, all.indexOf(img)) })
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (set && !d.open) d.showModal()
    if (!set && d.open) d.close()
  }, [set])

  const n = set?.srcs.length ?? 0
  const step = (d: number) => setSet((s) => (s ? { ...s, i: (s.i + d + s.srcs.length) % s.srcs.length } : s))
  const touch = useRef(0)

  return (
    <dialog
      ref={dlg}
      className="lb"
      aria-label="Картинка"
      onClose={() => setSet(null)}
      onClick={(e) => { if ((e.target as HTMLElement).tagName !== "BUTTON" && (e.target as HTMLElement).tagName !== "svg" && (e.target as HTMLElement).tagName !== "path") setSet(null) }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1) }}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
      onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (n > 1 && Math.abs(dx) > 60) step(dx < 0 ? 1 : -1) }}
    >
      {set && (
        <>
          <img src={set.srcs[set.i]} alt="" />
          <button type="button" className="lb__x" onClick={() => setSet(null)} aria-label="Закрыть">✕</button>
          {n > 1 && (
            <>
              <button type="button" className="lb__n lb__n--l" onClick={(e) => { e.stopPropagation(); step(-1) }} aria-label="Предыдущая">‹</button>
              <button type="button" className="lb__n lb__n--r" onClick={(e) => { e.stopPropagation(); step(1) }} aria-label="Следующая">›</button>
              <span className="lb__c">{set.i + 1} / {n}</span>
            </>
          )}
        </>
      )}
    </dialog>
  )
}
