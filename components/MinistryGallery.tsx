"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./MinistryShowcase.module.css"

export default function MinistryGallery({ photos }: { photos: { src: string; alt: string }[] }) {
  const [index, setIndex] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const count = photos.length

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (index !== null && !el.open) el.showModal()
    if (index === null && el.open) el.close()
  }, [index])

  const step = (direction: number) => setIndex(i => i === null || !count ? i : (i + direction + count) % count)
  const close = () => setIndex(null)

  if (!count) return null
  return <>
    <div className={styles.gallery}>
      {photos.map((photo, i) => <button key={photo.src + i} type="button" className={styles.photo} onClick={e => { trigger.current = e.currentTarget; setIndex(i) }} aria-label={`Увеличить фото: ${photo.alt}`}>
        <img src={photo.src} alt={photo.alt} loading="lazy" />
        <span aria-hidden="true">↗</span>
      </button>)}
    </div>
    <dialog ref={dialog} className={styles.dialog} aria-label="Галерея служения" onClose={() => { setIndex(null); trigger.current?.focus() }} onClick={e => { if (e.target === e.currentTarget) close() }} onKeyDown={e => {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1) }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1) }
    }}>
      {index !== null && <>
        <button type="button" className={styles.close} onClick={close} aria-label="Закрыть галерею">×</button>
        <img src={photos[index].src} alt={photos[index].alt} />
        {count > 1 && <div className={styles.controls}>
          <button type="button" onClick={() => step(-1)} aria-label="Предыдущее фото">←</button>
          <span aria-live="polite">{index + 1} / {count}</span>
          <button type="button" onClick={() => step(1)} aria-label="Следующее фото">→</button>
        </div>}
      </>}
    </dialog>
  </>
}
