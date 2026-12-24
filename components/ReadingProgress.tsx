"use client"

import { useEffect, useRef } from "react"
import styles from "./ReadingProgress.module.css"

export default function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const article = document.getElementById("reading-article")
    if (!article || !bar.current) return
    const indicator = bar.current
    let frame = 0
    const update = () => {
      frame = 0
      const rect = article.getBoundingClientRect()
      const distance = Math.max(1, rect.height - window.innerHeight)
      const progress = rect.height <= window.innerHeight ? (rect.top <= 0 ? 1 : 0) : Math.min(1, Math.max(0, -rect.top / distance))
      indicator.style.transform = `scaleX(${progress})`
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const observer = new ResizeObserver(schedule)
    observer.observe(article)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])
  return <div className={styles.track} aria-hidden="true"><div className={styles.bar} ref={bar} /></div>
}
