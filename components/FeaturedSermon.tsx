"use client"

import { useState } from "react"
import { ListenButton } from "./ListeningPlayer"
import styles from "./FeaturedSermon.module.css"

type Props = { id: string; title: string; scripture: string; kind: "video" | "audio"; url?: string; uploaded?: boolean }

function safeUrl(value?: string) {
  try {
    const url = new URL(value ?? "")
    return url.protocol === "https:" ? url : null
  } catch { return null }
}

export default function FeaturedSermon({ id, title, scripture, kind, url, uploaded }: Props) {
  const [playing, setPlaying] = useState(false)
  const [thumbnailFailed, setThumbnailFailed] = useState(false)
  const source = safeUrl(url)
  const youtubeId = source && ["www.youtube.com", "youtube.com"].includes(source.hostname) && source.pathname === "/watch"
    ? source.searchParams.get("v") : null
  const validYoutube = youtubeId && /^[A-Za-z0-9_-]{11}$/.test(youtubeId) ? youtubeId : null
  const canPlay = !!source && (uploaded || kind === "audio" || !!validYoutube)
  return <section className={styles.feature} aria-labelledby="featured-sermon-title">
    <div className={styles.body}>
      <div>
        <p className="label">Проповедь · {kind === "video" ? "Видео" : "Аудио"}</p>
        <h2 id="featured-sermon-title">{title}</h2>
        {scripture && <p>{scripture}</p>}
      </div>
      <div className={styles.actions}>
        {canPlay && <button className="btn btn--dark" type="button" aria-expanded={playing} onClick={() => setPlaying(!playing)}>
          {playing ? "Свернуть плеер" : kind === "video" ? "▶ Смотреть здесь" : "▶ Слушать здесь"}
        </button>}
        <a className="textlink" href={"/media/item/" + id}>Страница проповеди →</a>
      </div>
    </div>
    {!playing && kind === "video" && canPlay && <button type="button" className={styles.preview} onClick={() => setPlaying(true)} aria-label={`Смотреть: ${title}`}>
      <svg viewBox="0 0 360 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1.4" opacity=".35">
          {Array.from({length: 7}, (_, i) => <ellipse key={i} cx="180" cy="60" rx={45 + i * 19} ry={23 + i * 8}/>)}
        </g>
      </svg>
      {validYoutube && !thumbnailFailed ? <img className={styles.thumbnail} src={`https://i.ytimg.com/vi/${validYoutube}/hqdefault.jpg`} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setThumbnailFailed(true)}/> :
        uploaded && source ? <video className={styles.thumbnail} src={source.href} preload="metadata" muted playsInline aria-hidden="true" tabIndex={-1}/> : null}
      <span aria-hidden="true">▶</span>
    </button>}
    {playing && source && <div className={styles.player}>
      {kind === "audio" ? <ListenButton track={{id,title,url:source.href,href:"/media/item/"+id}} /> :
        uploaded ? <video controls autoPlay playsInline preload="none" src={source.href} /> :
        validYoutube ? <iframe title={title} src={"https://www.youtube-nocookie.com/embed/" + validYoutube + "?autoplay=1"} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : null}
    </div>}
  </section>
}
