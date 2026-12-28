"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./MinistryGallery.module.css"

const words = {
  ru: ["Галерея служения", "Закрыть галерею", "Увеличить", "Уменьшить", "Предыдущее фото", "Следующее фото", "Скачать фото", "Выбрать фото"],
  uk: ["Галерея служіння", "Закрити галерею", "Збільшити", "Зменшити", "Попереднє фото", "Наступне фото", "Завантажити фото", "Вибрати фото"],
  it: ["Galleria del ministero", "Chiudi galleria", "Ingrandisci", "Riduci", "Foto precedente", "Foto successiva", "Scarica foto", "Scegli foto"],
  en: ["Ministry gallery", "Close gallery", "Zoom in", "Zoom out", "Previous photo", "Next photo", "Download photo", "Choose photo"],
}
const cinema = {
  ru: { play: "▶ Автопоказ", pause: "Ⅱ Пауза", speed: "Темп", progress: "Прогресс альбома", slide: "Слайдшоу галереи", grid: "▦ Сетка", slideshow: "▣ Слайдшоу", seconds: "сек" },
  uk: { play: "▶ Автопоказ", pause: "Ⅱ Пауза", speed: "Темп", progress: "Прогрес альбому", slide: "Слайдшоу галереї", grid: "▦ Сітка", slideshow: "▣ Слайдшоу", seconds: "с" },
  it: { play: "▶ Riproduci", pause: "Ⅱ Pausa", speed: "Velocità", progress: "Avanzamento album", slide: "Presentazione fotografica", grid: "▦ Griglia", slideshow: "▣ Presentazione", seconds: "s" },
  en: { play: "▶ Autoplay", pause: "Ⅱ Pause", speed: "Speed", progress: "Album progress", slide: "Gallery slideshow", grid: "▦ Grid", slideshow: "▣ Slideshow", seconds: "s" },
}

export default function MinistryGallery({ photos, lang = "ru", presentation = false }: { photos: { src: string; alt: string; download?: string }[]; lang?: keyof typeof words; presentation?: boolean }) {
  const t = words[lang]
  const c = cinema[lang]
  const [zoom, setZoom] = useState(false)
  const [index, setIndex] = useState<number | null>(null)
  const [mode, setMode] = useState<"grid" | "slide">("grid")
  const [slide, setSlide] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [tempo, setTempo] = useState(5)
  const presentationRef = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const slideTouch = useRef<{ x: number; y: number } | null>(null)
  const mouseDrag = useRef<{ x: number; moved: boolean } | null>(null)
  const skipClick = useRef(false)
  const count = photos.length

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (index !== null && !el.open) el.showModal()
    if (index === null && el.open) el.close()
  }, [index])

  useEffect(() => {
    if (!playing || mode !== "slide" || index !== null || count < 2) return
    const timer = window.setTimeout(() => setSlide(i => (i + 1) % count), tempo * 1000)
    return () => window.clearTimeout(timer)
  }, [playing, mode, index, count, tempo, slide])

  useEffect(() => {
    if (!playing) return
    const stopWhenHidden = () => { if (document.hidden) setPlaying(false) }
    document.addEventListener("visibilitychange", stopWhenHidden)
    const el = presentationRef.current
    const observer = el && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(entries => {
          if (entries.some(entry => !entry.isIntersecting)) setPlaying(false)
        }, { threshold: 0.05 }) : null
    if (el) observer?.observe(el)
    return () => { document.removeEventListener("visibilitychange", stopWhenHidden); observer?.disconnect() }
  }, [playing])

  const advanceSlide = (direction: number) => { setPlaying(false); setSlide(i => (i + direction + count) % count) }
  const chooseSlide = (i: number) => { setPlaying(false); setSlide(i) }
  const select = (i: number) => { setPlaying(false); setZoom(false); setIndex(i) }
  const step = (direction: number) => { setZoom(false); setIndex(i => i === null || !count ? i : (i + direction + count) % count) }
  const close = () => { setZoom(false); setIndex(null) }
  const current = index !== null ? photos[index] : null
  if (!count) return null

  return <>
    {presentation && count > 1 && <div className={styles.modeSwitch} aria-label="Вид галереи">
      <button type="button" aria-pressed={mode === "grid"} onClick={() => { setPlaying(false); setMode("grid") }}>{c.grid}</button>
      <button type="button" aria-pressed={mode === "slide"} onClick={() => setMode("slide")}>{c.slideshow}</button>
    </div>}
    {presentation && mode === "slide" && count > 1 ? <div ref={presentationRef} className={styles.presentation} tabIndex={0}
      aria-label={c.slide}
      onKeyDown={e => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault(); advanceSlide(e.key === "ArrowRight" ? 1 : -1)
        }
      }}
      onTouchStart={e => { const t = e.touches[0]; slideTouch.current = { x: t.clientX, y: t.clientY } }}
      onTouchEnd={e => {
        const start = slideTouch.current, t = e.changedTouches[0]; slideTouch.current = null
        if (!start || !t) return
        const dx = t.clientX - start.x, dy = t.clientY - start.y
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) advanceSlide(dx < 0 ? 1 : -1)
      }}
      onTouchCancel={() => { slideTouch.current = null }}>
      <button type="button" className={styles.slideImage} aria-label={photos[slide].alt}
        data-cursor="zoom"
        onPointerDown={e => {
          if (e.pointerType === "mouse" && e.button === 0) mouseDrag.current = { x: e.clientX, moved: false }
        }}
        onPointerMove={e => {
          const drag = mouseDrag.current
          if (!drag || e.pointerType !== "mouse") return
          if (Math.abs(e.clientX - drag.x) > 8 && !drag.moved) {
            drag.moved = true
            e.currentTarget.setPointerCapture(e.pointerId)
          }
        }}
        onPointerUp={e => {
          const drag = mouseDrag.current
          mouseDrag.current = null
          if (!drag?.moved) return
          const dx = e.clientX - drag.x
          skipClick.current = true
          if (Math.abs(dx) > 40) advanceSlide(dx < 0 ? 1 : -1)
          if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
          setTimeout(() => { skipClick.current = false }, 0)
        }}
        onPointerLeave={() => { if (!mouseDrag.current?.moved) mouseDrag.current = null }}
        onPointerCancel={() => { mouseDrag.current = null }}
        onClick={e => {
          if (skipClick.current) { e.preventDefault(); return }
          trigger.current = e.currentTarget; select(slide)
        }}>
        <img key={photos[slide].src} src={photos[slide].src} alt="" draggable={false} />
      </button>
      <div className={styles.slideControls}>
        <div aria-live={playing ? "off" : "polite"}><strong>{photos[slide].alt}</strong><span> {slide + 1} / {count}</span></div>
        <div className={styles.arrows}>
          <button type="button" aria-label={t[4]} onClick={() => advanceSlide(-1)}>←</button>
          <button type="button" aria-label={t[5]} onClick={() => advanceSlide(1)}>→</button>
        </div>
      </div>
      <div className={styles.cinemaControls}>
        <button type="button" className={styles.autoPlay} aria-pressed={playing} onClick={() => setPlaying(v => !v)}>{playing ? c.pause : c.play}</button>
        <label className={styles.tempo}>{c.speed}<select aria-label={c.speed} value={tempo} onChange={e => setTempo(Number(e.target.value))}>
          {[3, 5, 8, 12].map(seconds => <option key={seconds} value={seconds}>{seconds} {c.seconds}</option>)}
        </select></label>
        <progress className={styles.albumProgress} aria-label={c.progress} value={slide + 1} max={count} />
      </div>
      <div className={styles.thumbnails}>{photos.map((photo, i) => <button key={photo.src + i} type="button"
        aria-label={photo.alt} aria-current={slide === i ? "true" : undefined} onClick={() => chooseSlide(i)}>
        <img src={photo.src} alt="" loading="lazy" /></button>)}</div>
    </div> : <div className={styles.mosaic} data-count={count}>
      {photos.map((photo, i) => <button key={photo.src + i} type="button" className={styles.tile}
        data-cursor="zoom"
        onClick={e => { trigger.current = e.currentTarget; select(i) }} aria-label={`Увеличить фото: ${photo.alt}`}>
        <img src={photo.src} alt="" loading="lazy" />
        <span className={styles.caption}><span>{photo.alt}</span><span className={styles.expand} aria-hidden="true">↗</span></span>
      </button>)}
    </div>}
    <dialog ref={dialog} className={styles.dialog} aria-label={t[0]}
      onClose={() => { close(); trigger.current?.focus() }}
      onClick={e => { if (e.target === e.currentTarget) close() }}
      onKeyDown={e => {
        if (e.key === "ArrowRight") { e.preventDefault(); step(1) }
        if (e.key === "ArrowLeft") { e.preventDefault(); step(-1) }
      }}>
      {current && index !== null && <div className={styles.viewer}>
        <button type="button" className={styles.close} onClick={close} aria-label={t[1]}>×</button>
        <div className={styles.imageArea + (zoom ? " " + styles.zoomed : "")}
          onTouchStart={e => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY } }}
          onTouchEnd={e => {
            const start = touch.current, t = e.changedTouches[0]; touch.current = null
            if (!start || !t || count < 2 || zoom) return
            const dx = t.clientX - start.x, dy = t.clientY - start.y
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1)
          }}
          onTouchCancel={() => { touch.current = null }}>
          <img src={current.src} alt={current.alt} />
        </div>
        <div className={styles.controls}>
          <div className={styles.description}><strong>{current.alt}</strong><span aria-live="polite">{index + 1} / {count}</span></div>
          <button type="button" className={styles.zoomButton} aria-pressed={zoom} onClick={() => setZoom(v => !v)}>{zoom ? t[3] : t[2]}</button>
          {current.download&&<a className="chip" href={current.download} download>{t[6]} ↓</a>}
          {count > 1 && <div className={styles.arrows}>
            <button type="button" onClick={() => step(-1)} aria-label={t[4]}>←</button>
            <button type="button" onClick={() => step(1)} aria-label={t[5]}>→</button>
          </div>}
        </div>
        {count > 1 && <div className={styles.thumbnails} aria-label={t[7]}>{photos.map((photo, i) => <button key={photo.src + i} type="button" aria-label={photo.alt} aria-current={index === i ? "true" : undefined} onClick={() => select(i)}><img src={photo.src} alt="" loading="lazy"/></button>)}</div>}
      </div>}
    </dialog>
  </>
}
