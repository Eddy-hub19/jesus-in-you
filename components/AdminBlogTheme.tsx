"use client"

import { useState } from "react"
import { saveBlogTheme } from "@/app/admin/actions"
import { POST_THEMES, type PostTheme } from "@/lib/story-types"

// Один цвет для карточек всех постов блога.
export function BlogTheme({ initial }: { initial: PostTheme }) {
  const [v, setV] = useState<PostTheme>(initial)
  const [msg, setMsg] = useState("")
  async function pick(k: PostTheme) {
    setV(k)
    setMsg("")
    try {
      const r = await saveBlogTheme(k)
      setMsg(r.msg ?? "")
    } catch {
      setMsg("Ошибка сети.")
    }
  }
  return (
    <div className="adm-field">
      <span className="adm-field__t">Цвет карточек блога <small>один для всех постов, сохраняется сразу</small></span>
      <div className="adm-chips" role="group" aria-label="Цвет карточек блога">
        {POST_THEMES.map(([k, l, g]) => (
          <button key={k} type="button" className="adm-chip" aria-pressed={v === k} onClick={() => pick(k)}>
            <i className="adm-sw" style={{ background: g }} aria-hidden="true" />{l}
          </button>
        ))}
      </div>
      {msg && <small role="status">{msg}</small>}
    </div>
  )
}
