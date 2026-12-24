"use client"

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import styles from "./ListeningPlayer.module.css"

type Track = { id: string; title: string; url: string; href: string }
type Player = { track: Track | null; start: (track: Track) => void; toggle: () => void; playing: boolean }
const Context = createContext<Player | null>(null)
function validSource(value: string) {
  try { const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password } catch { return false }
}
function clock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00"
  const n = Math.floor(seconds)
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0")
}
export function ListeningProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [track, setTrack] = useState<Track | null>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState("")
  const shouldPlay = useRef(false)
  function play() {
    const el = audio.current
    if (el) void el.play().catch(() => setError("Не удалось воспроизвести запись. Проверьте соединение и попробуйте снова."))
  }
  function start(next: Track) {
    if (!validSource(next.url) || !/^\/media\/item\/[a-zA-Z0-9_-]+$/.test(next.href)) return
    setError("")
    if (track?.id === next.id) { if (audio.current?.paused) play(); else audio.current?.pause(); return }
    shouldPlay.current = true
    setTime(0); setDuration(0); setTrack(next)
  }
  useEffect(() => {
    if (track && shouldPlay.current) {
      shouldPlay.current = false
      const el = audio.current
      if (el) void el.play().catch(() => setError("Нажмите воспроизведение, чтобы начать слушать."))
    }
  }, [track])
  function toggle() { if (audio.current?.paused) { setError(""); play() } else audio.current?.pause() }
  function close() { shouldPlay.current = false; audio.current?.pause(); setTrack(null); setPlaying(false); setError(""); setTime(0); setDuration(0) }
  return <Context.Provider value={{ track, start, toggle, playing }}>
    {children}
    <audio ref={audio} src={track?.url} preload="metadata"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
      onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
      onDurationChange={e => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
      onError={() => { if (track) { setPlaying(false); setError("Запись недоступна. Попробуйте открыть её страницу.") } }}/>
    {track && <aside className={styles.player} aria-label="Аудиоплеер служения">
      <div className={styles.info}><span className={styles.badge} aria-hidden="true">♫</span><a href={track.href}>{track.title}</a></div>
      <button type="button" onClick={toggle} aria-label={playing ? "Пауза" : "Воспроизвести"}>{playing ? "Ⅱ" : "▶"}</button>
      <div className={styles.progress}><input type="range" min={0} max={duration || 1} step=".1" value={Math.min(time, duration || 1)} disabled={!duration} aria-label="Позиция записи"
        onChange={e => { if (audio.current) { audio.current.currentTime = Number(e.target.value); setTime(Number(e.target.value)) } }}/>
        <small>{clock(time)} / {clock(duration)}</small></div>
      <button type="button" onClick={close} aria-label="Закрыть плеер">×</button>
      {error && <p role="status">{error}</p>}
    </aside>}
  </Context.Provider>
}
export function ListenButton({ track }: { track: Track }) {
  const player = useContext(Context)
  if (!player || !validSource(track.url)) return <audio controls preload="none" src={track.url} />
  const active = player.track?.id === track.id
  return <button type="button" className="btn btn--dark" onClick={() => player.start(track)} aria-pressed={active && player.playing}>
    {active && player.playing ? "Ⅱ Пауза" : "▶ Слушать в плеере"}
  </button>
}
