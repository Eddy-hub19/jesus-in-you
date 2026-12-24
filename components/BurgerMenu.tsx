"use client"

import { useEffect, useRef, useState } from "react"

export default function BurgerMenu({ base = "" }: { base?: string }) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const previousOverflow = document.documentElement.style.overflow
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); button.current?.focus(); return }
      if (e.key !== "Tab") return
      const links = Array.from(panel.current?.querySelectorAll<HTMLElement>("a[href],button:not([disabled])") ?? [])
      const controls = [button.current, ...links].filter((x): x is HTMLElement => !!x)
      const first = controls[0], last = controls[controls.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
    }
    addEventListener("keydown", k)
    document.documentElement.style.overflow = "hidden"
    return () => { removeEventListener("keydown", k); document.documentElement.style.overflow = previousOverflow }
  }, [open])
  const close = () => setOpen(false)
  const P = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  const items: [string, string, string, string][] = [
    [`${base}#about`, "Обо мне", "coral", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 3.6-7 8-7s8 3 8 7"],
    [`${base}#story`, "Моя история", "coral", "M12 21s-7-4.4-9-9.2C1.6 8 4 5 7 5c2 0 3.4 1 5 3 1.600-2 3-3 5-3 3 0 5.400 3 4 6.800C19 16.600 12 21 12 21Z"],
    ["/ministry", "Служение", "sage", "M12 3v18M5 9h14"],
    [`${base}#blog`, "Блог", "sky", "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"],
    [`${base}#questions`, "Вопросы", "plum", "M9.500 9a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .9-1 1.700M12 17h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"],
    ["/search", "Поиск по сайту", "sky", "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l5 5"],
    ["/worship", "Прославление", "gold", "M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3M20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3"],
    ["/media", "Медиатека", "sky", "M3 5h18v14H3zM10 9l5 3-5 3z"],
    ["/topics", "Карта тем", "sage", "M4 5h16v14H4zM8 9h8M8 13h5"],
    ["/sermons", "Серии проповедей", "sky", "M5 4h14v16H5zM9 9h6M9 13h6"],
    ["/saved", "Моя библиотека", "gold", "M6 3h12v18l-6-4-6 4z"],
    ["/books", "Книги", "gold", "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5ZM8 7h7"],
    ["/my-testimonies", "Мои свидетельства", "sage", "M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z"],
    [`${base}#connect-ministry`, "Контакты", "sky", "M4 6h16v12H4zM4 7l8 6 8-6"],
    [`${base}#support`, "Поддержать", "cocoa", "M12 21s-7-4.400-9-9.200C1.600 8 4 5 7 5c2 0 3.400 1 5 3 1.600-2 3-3 5-3 3 0 5.400 3 4 6.800C19 16.600 12 21 12 21Z"],
  ]
  return (
    <div className="burger">
      <button ref={button} type="button" className={`burger__btn${open ? " is-open" : ""}`} aria-label={open ? "Закрыть меню" : "Открыть меню"} aria-expanded={open} aria-controls="burger-panel" onClick={() => setOpen(!open)}>
        <span /><span /><span />
      </button>
      {open && <div className="burger__back" onClick={() => { close(); button.current?.focus() }} />}
      <div ref={panel} className={`burger__panel${open ? " is-open" : ""}`} id="burger-panel" hidden={!open}>
        <nav aria-label="Мобильное меню">
          {items.map(([h, l, c, d], i) => (
            <a key={h} href={h} onClick={close} className={`burger__i burger__i--${c}`} style={{ animationDelay: `${i * 40}ms` }}>
              <span className="burger__ico">{P(d)}</span>
              <span className="burger__t">{l}</span>
              <span className="burger__go" aria-hidden="true">→</span>
            </a>
          ))}
        </nav>
        <div className="burger__cta">
          <a className="btn btn--dark" href="https://t.me/cuoredidio" onClick={close}><svg className="ico" aria-hidden="true"><use href="#i-chat" /></svg> Заходите в чат</a>
          <a className="btn btn--accent" href="https://t.me/daniilbielikov" onClick={close}>Написать мне <svg className="arr" aria-hidden="true"><use href="#i-up" /></svg></a>
        </div>
        <p className="burger__foot">Христос в тебе<span className="dot">.</span></p>
      </div>
    </div>
  )
}
