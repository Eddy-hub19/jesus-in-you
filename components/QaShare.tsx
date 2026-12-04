"use client"

import { useState } from "react"
import { SITE_URL } from "@/lib/site"

// Кнопка копирует ссылку на блок «Вопросы». Адрес подставляется сам: текущий домен сайта,
// а при локальной разработке (localhost, адреса сети) всегда боевой, чтобы в буфер не попал локальный адрес.
function link() {
  const local = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname) || location.hostname.endsWith(".local")
  return `${local ? SITE_URL : location.origin}/#questions`
}

export default function QaShare() {
  const [copied, setCopied] = useState(false)

  async function copy() {
    const url = link()
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // запасной способ для браузеров без доступа к буферу
      const t = document.createElement("textarea")
      t.value = url
      t.style.position = "fixed"
      t.style.opacity = "0"
      document.body.appendChild(t)
      t.select()
      try { document.execCommand("copy") } catch {}
      t.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="qa__share">
      <button type="button" className="btn btn--outline" onClick={copy} aria-live="polite">{copied ? "Ссылка скопирована ✓" : "Скопировать ссылку"}</button>
    </div>
  )
}
