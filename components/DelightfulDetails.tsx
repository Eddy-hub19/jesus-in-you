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
    let frame = 0
    let pending: {x:number;y:number} | null = null
    const clear = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0; pending = null
      if (lastMode.current) { lastMode.current = ""; setMode("") }
    }
    const flush = () => {
      frame = 0
      if (pending && cursor.current && lastMode.current && !document.hidden) {
        cursor.current.style.transform = `translate3d(${pending.x}px,${pending.y}px,0)`
      }
      pending = null
    }
    const move = (event: PointerEvent) => {
      if (document.hidden || document.documentElement.dataset.motion === "off") { clear(); return }
      const node = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-cursor]") : null
      const next = node?.dataset.cursor ?? ""
      if (!next) { clear(); return }
      if (next !== lastMode.current) { lastMode.current = next; setMode(next) }
      pending = {x:event.clientX,y:event.clientY}
      if (!frame) frame = requestAnimationFrame(flush)
    }
    const sync = () => {
      document.removeEventListener("pointermove", move)
      clear()
      if (pointer.matches && !reduced.matches && !document.hidden && document.documentElement.dataset.motion !== "off") document.addEventListener("pointermove", move, {passive:true})
    }
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]})
    pointer.addEventListener("change",sync); reduced.addEventListener("change",sync)
    document.addEventListener("visibilitychange",sync); document.documentElement.addEventListener("pointerleave",clear); window.addEventListener("blur",clear)
    sync()
    return () => {
      observer.disconnect(); pointer.removeEventListener("change",sync); reduced.removeEventListener("change",sync)
      document.removeEventListener("visibilitychange",sync); document.documentElement.removeEventListener("pointerleave",clear); window.removeEventListener("blur",clear)
      document.removeEventListener("pointermove",move); if(frame) cancelAnimationFrame(frame)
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
