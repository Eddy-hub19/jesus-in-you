"use client"

import { useEffect, useState } from "react"

// Кнопка «Наверх» слева внизу: появляется при прокрутке, кольцо вокруг стрелки показывает, сколько страницы пройдено.
export default function ToTop() {
  const [on, setOn] = useState(false)
  const [p, setP] = useState(0)
  useEffect(() => {
    let raf = 0
    const f = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight
        setOn(scrollY > 300)
        setP(max > 0 ? Math.min(1, scrollY / max) : 0)
      })
    }
    f()
    addEventListener("scroll", f, { passive: true })
    addEventListener("resize", f)
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", f); removeEventListener("resize", f) }
  }, [])
  const R = 22
  const C = 2 * Math.PI * R
  return (
    <button
      type="button"
      className={`totop${on ? " is-on" : ""}`}
      aria-label="Наверх"
      title="Наверх"
      tabIndex={on ? 0 : -1}
      onClick={() => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
    >
      <svg className="totop__ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={R} fill="none" stroke="rgba(217,113,78,.2)" strokeWidth="3" />
        <circle cx="24" cy="24" r={R} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} transform="rotate(-90 24 24)" />
      </svg>
      <svg className="totop__arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  )
}
