"use client"

import { useState } from "react"

const PROFILE = "https://www.tiktok.com/@godsgracewithme"

export default function TikTokFeed() {
  const [loaded, setLoaded] = useState(false)
  return (
    <section className="blog" id="tiktok" aria-labelledby="tiktok-title">
      <div className="container">
        <div className="sec-head">
          <div>
            <h2 id="tiktok-title">Видео TikTok<span className="dot">.</span></h2>
            <p>Короткие проповеди, библейские размышления и видео о жизни со Христом.</p>
          </div>
          <a className="textlink" href={PROFILE} target="_blank" rel="noopener noreferrer">Все видео в TikTok →</a>
        </div>
        {loaded ? (
          <div style={{ maxWidth: 760, margin: "0 auto" }}>
            <iframe title="Последние видео TikTok @godsgracewithme" src="/tiktok-feed.html" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" allow="autoplay; fullscreen" referrerPolicy="no-referrer" style={{ width: "100%", height: 660, border: 0, borderRadius: 16, background: "#fff" }} />
            <p><a className="textlink" href={PROFILE} target="_blank" rel="noopener noreferrer">Не отображаются видео? Открыть профиль →</a></p>
            <button type="button" className="btn btn--outline" onClick={() => setLoaded(false)}>Скрыть видеоленту</button>
          </div>
        ) : (
          <div style={{ padding: "24px", border: "1px solid #e8dfd3", borderRadius: 20, background: "#fffdf9" }}>
            <p>Открой ленту, чтобы увидеть последние публичные видео. При загрузке TikTok может получать данные о твоём устройстве.</p>
            <button type="button" className="btn btn--accent" onClick={() => setLoaded(true)}>Показать видео TikTok</button>
          </div>
        )}
      </div>
    </section>
  )
}
