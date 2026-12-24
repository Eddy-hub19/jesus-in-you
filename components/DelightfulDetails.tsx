"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./DelightfulDetails.module.css"

const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]

export default function DelightfulDetails() {
  const cursor = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const lastMode = useRef("")
  const [mode, setMode] = useState("")
  const [surprise, setSurprise] = useState(false)

  useEffect(() => {
    const pointer = matchMedia("(hover: hover) and (pointer: fine)")
    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    if (pointer.matches && !reduced.matches) {
      const move = (event: PointerEvent) => {
        const node = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-cursor]") : null
        const next = document.documentElement.dataset.motion === "off" ? "" : node?.dataset.cursor ?? ""
        if (cursor.current && next) cursor.current.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`
        if (next !== lastMode.current) { lastMode.current = next; setMode(next) }
      }
      document.addEventListener("pointermove", move, { passive: true })
      return () => document.removeEventListener("pointermove", move)
    }
  }, [])

  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      const target = event.target
      if (target instanceof HTMLElement && target.closest("input,textarea,select,[contenteditable=true]")) { progress.current = 0; return }
      const expected = code[progress.current]
      if (event.key.toLowerCase() === expected.toLowerCase()) {
        progress.current += 1
        if (progress.current === code.length) { setSurprise(true); progress.current = 0 }
      } else progress.current = event.key === code[0] ? 1 : 0
    }
    document.addEventListener("keydown", listen)
    return () => document.removeEventListener("keydown", listen)
  }, [])

  return <>
    <div ref={cursor} aria-hidden="true" className={`${styles.cursor} ${mode ? styles.visible : ""}`} data-mode={mode}>{mode === "zoom" ? <><span className={styles.lens}/>Увеличить</> : mode === "play" ? <><span className={styles.play}/>Смотреть</> : null}</div>
    {surprise && <aside className={styles.surprise} role="status" aria-live="polite"><span className={styles.spark} aria-hidden="true">✦</span><div><strong>Ты нашёл маленькую пасхалку!</strong><p>«Христос в вас, упование славы» · Колоссянам 1:27</p></div><button type="button" onClick={() => setSurprise(false)} aria-label="Закрыть пасхалку">×</button></aside>}
  </>
}
