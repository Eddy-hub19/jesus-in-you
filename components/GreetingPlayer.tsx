"use client"

import { useEffect, useRef, useState } from "react"

// Если волна не сохранена (браузер не смог разобрать файл), рисуем «голосовой» узор.
const fake = (n: number) => Array.from({ length: n }, (_, i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.31 + 1)))
// Растягиваем сохранённую волну на нужное число столбиков.
const fit = (src: number[], n: number) => Array.from({ length: n }, (_, i) => {
  const x = (i / Math.max(1, n - 1)) * (src.length - 1)
  const a = Math.floor(x)
  return src[a] + ((src[Math.min(src.length - 1, a + 1)] - src[a]) * (x - a))
})
const fmt = (s: number) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00")

/** Голосовое сообщение: кнопка play, волна с прогрессом (по ней можно перематывать), время. */
export default function GreetingPlayer({ url, title, caption, peaks }: { url: string; title: string; caption: string; peaks: number[] }) {
  const a = useRef<HTMLAudioElement>(null)
  const [play, setPlay] = useState(false)
  const [t, setT] = useState(0)
  const [d, setD] = useState(0)
  const wave = useRef<HTMLDivElement>(null)
  const [n, setN] = useState(48)
  const bars = peaks.length >= 8 ? fit(peaks, n) : fake(n)
  const p = d > 0 ? t / d : 0

  // столько столбиков, сколько влезает в ширину: волна всегда на весь блок
  useEffect(() => {
    const el = wave.current
    if (!el) return
    const f = () => setN(Math.max(16, Math.floor((el.clientWidth + 3) / 7)))
    f()
    const ro = new ResizeObserver(f)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const el = a.current
    if (!el) return
    const on = () => setPlay(true), off = () => setPlay(false)
    const tick = () => setT(el.currentTime)
    let tried = false
    const meta = () => {
      if (isFinite(el.duration) && el.duration > 0) return setD(el.duration)
      // у некоторых ogg/webm в заголовке нет длины: узнаём её, разобрав файл целиком
      if (tried) return
      tried = true
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return
      fetch(el.currentSrc || el.src)
        .then((r) => r.arrayBuffer())
        .then((buf) => { const c = new AC(); return c.decodeAudioData(buf).finally(() => void c.close()) })
        .then((x) => setD(x.duration))
        .catch(() => {})
    }
    if (el.readyState >= 1) meta()
    el.addEventListener("play", on); el.addEventListener("pause", off); el.addEventListener("ended", off)
    el.addEventListener("timeupdate", tick); el.addEventListener("loadedmetadata", meta); el.addEventListener("durationchange", meta)
    return () => {
      el.removeEventListener("play", on); el.removeEventListener("pause", off); el.removeEventListener("ended", off)
      el.removeEventListener("timeupdate", tick); el.removeEventListener("loadedmetadata", meta); el.removeEventListener("durationchange", meta)
    }
  }, [])

  const toggle = () => { const el = a.current; if (el) el.paused ? el.play().catch(() => {}) : el.pause() }
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = a.current
    if (!el || !d) return
    const r = e.currentTarget.getBoundingClientRect()
    el.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * d
  }
  const key = (e: React.KeyboardEvent) => {
    const el = a.current
    if (!el || !d) return
    if (e.key === "ArrowRight") el.currentTime = Math.min(d, el.currentTime + 5)
    if (e.key === "ArrowLeft") el.currentTime = Math.max(0, el.currentTime - 5)
  }

  return (
    <section className="greet" aria-label="Голосовое приветствие">
      <div className="container">
        <div className="reveal">
        <div className={`greet__card${play ? " is-play" : ""}`}>
          <button type="button" className="greet__btn" onClick={toggle} aria-label={play ? "Пауза" : "Слушать приветствие"}>
            {play
              ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" fill="none" /></svg>
              : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" /></svg>}
          </button>
          <div className="greet__main">
            <p className="greet__t"><b>{title || "Приветствие"}</b>{caption && <span>{caption}</span>}</p>
            <div className="greet__wave" ref={wave} role="slider" tabIndex={0} aria-label="Перемотка" aria-valuemin={0} aria-valuemax={Math.round(d)} aria-valuenow={Math.round(t)} onClick={seek} onKeyDown={key}>
              {bars.map((h, i) => (
                <i key={i} className={(i + 0.5) / bars.length <= p ? "is-on" : ""} style={{ height: `${Math.max(12, h * 100)}%` }} />
              ))}
            </div>
            <p className="greet__time"><span>{fmt(t)}</span><span>{d ? fmt(d) : ""}</span></p>
          </div>
        </div>
        </div>
        <audio ref={a} src={url} preload="metadata" />
      </div>
    </section>
  )
}
