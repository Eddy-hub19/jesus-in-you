"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./MinistryGallery.module.css"

export default function MinistryGallery({ photos }: { photos: { src: string; alt: string }[] }) {
  const [index, setIndex] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const count = photos.length

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (index !== null && !el.open) el.showModal()
    if (index === null && el.open) el.close()
  }, [index])

  const step = (direction: number) => setIndex(i => i === null || !count ? i : (i + direction + count) % count)
  const close = () => setIndex(null)
  const current = index !== null ? photos[index] : null
  if (!count) return null

  return <>
    <div className={styles.mosaic} data-count={count}>
      {photos.map((photo, i) => <button key={photo.src + i} type="button" className={styles.tile}
        onClick={e => { trigger.current = e.currentTarget; setIndex(i) }} aria-label={`Увеличить фото: ${photo.alt}`}>
        <img src={photo.src} alt="" loading="lazy" />
        <span className={styles.caption}><span>{photo.alt}</span><span className={styles.expand} aria-hidden="true">↗</span></span>
      </button>)}
    </div>
    <dialog ref={dialog} className={styles.dialog} aria-label="Галерея служения"
      onClose={() => { setIndex(null); trigger.current?.focus() }}
      onClick={e => { if (e.target === e.currentTarget) close() }}
      onKeyDown={e => {
        if (e.key === "ArrowRight") { e.preventDefault(); step(1) }
        if (e.key === "ArrowLeft") { e.preventDefault(); step(-1) }
      }}>
      {current && index !== null && <div className={styles.viewer}>
        <button type="button" className={styles.close} onClick={close} aria-label="Закрыть галерею">×</button>
        <div className={styles.imageArea}
          onTouchStart={e => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY } }}
          onTouchEnd={e => {
            const start = touch.current, t = e.changedTouches[0]; touch.current = null
            if (!start || !t || count < 2) return
            const dx = t.clientX - start.x, dy = t.clientY - start.y
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1)
          }}
          onTouchCancel={() => { touch.current = null }}>
          <img src={current.src} alt={current.alt} />
        </div>
        <div className={styles.controls}>
          <div className={styles.description}><strong>{current.alt}</strong><span aria-live="polite">{index + 1} / {count}</span></div>
          {count > 1 && <div className={styles.arrows}>
            <button type="button" onClick={() => step(-1)} aria-label="Предыдущее фото">←</button>
            <button type="button" onClick={() => step(1)} aria-label="Следующее фото">→</button>
          </div>}
        </div>
      </div>}
    </dialog>
  </>
}
