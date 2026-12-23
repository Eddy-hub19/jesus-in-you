"use client"

import { useState } from "react"

export default function ShareSite() {
  const [message, setMessage] = useState("")
  const [fallback, setFallback] = useState("")
  async function share() {
    const url = window.location.origin + "/"
    setMessage(""); setFallback("")
    if (navigator.share) {
      try { await navigator.share({ title: "Христос в тебе", url }); return }
      catch (e) { if (e instanceof Error && e.name === "AbortError") return }
    }
    try { await navigator.clipboard.writeText(url); setMessage("Ссылка скопирована") }
    catch { setFallback(url); setMessage("Скопируйте ссылку") }
  }
  return <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:8,marginTop:12}}>
    <button className="textlink" type="button" onClick={share}>Поделиться сайтом ↗</button>
    <span role="status">{message}</span>
    {fallback && <input aria-label="Ссылка на сайт" readOnly value={fallback} onFocus={e => e.currentTarget.select()} />}
  </div>
}
