"use client"

import { useState } from "react"

export default function MediaShare({ id, title }: { id: string; title: string }) {
  const [message, setMessage] = useState("")
  const [fallback, setFallback] = useState("")
  async function share() {
    const url = new URL("/media", window.location.origin)
    url.hash = "media-" + id
    setMessage("")
    setFallback("")
    if (navigator.share) {
      try {
        await navigator.share({ title, url: url.href })
        return
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return
      }
    }
    try {
      await navigator.clipboard.writeText(url.href)
      setMessage("Ссылка скопирована")
    } catch {
      setFallback(url.href)
      setMessage("Скопируйте ссылку ниже")
    }
  }
  return <div style={{ marginTop: 12 }}>
    <button type="button" className="chip chip--sky" onClick={share}>Поделиться</button>
    <span role="status" style={{ display: "block", fontSize: 14 }}>{message}</span>
    {fallback && <input aria-label="Ссылка на материал" readOnly value={fallback} onFocus={e => e.currentTarget.select()} style={{ width: "100%" }} />}
  </div>
}
