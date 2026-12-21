"use client"

import { useState, type FormEvent } from "react"
import { signUploads, signGreetingUpload } from "@/app/admin/actions"

export type MediaInput = { kind: "photo" | "video" | "audio"; title: string; category: string; description: string; path: string; link: string }
const field = { display: "block", width: "100%", padding: 10, border: "1px solid #d9cdbd", borderRadius: 10, background: "#fffdf9", color: "#2e2925" }

export function MediaForm({ save }: { save: (input: MediaInput) => Promise<{ ok?: boolean; msg: string }> }) {
  const [kind, setKind] = useState<MediaInput["kind"]>("photo")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const file = data.get("file")
    const input: MediaInput = { kind, title: String(data.get("title") ?? ""), category: String(data.get("category") ?? ""), description: String(data.get("description") ?? ""), path: "", link: String(data.get("link") ?? "") }
    if (!input.title.trim()) { setMessage("Введите название."); return }
    setBusy(true); setMessage("")
    try {
      if (kind !== "video") {
        if (!(file instanceof File) || !file.size) throw new Error("Выберите файл.")
        let target: { path: string; url: string } | undefined
        if (kind === "photo") {
          const signed = await signUploads([{ type: file.type, size: file.size }])
          target = signed.items?.[0]
          if (!target) throw new Error(signed.msg ?? "Не удалось подготовить загрузку.")
        } else {
          const signed = await signGreetingUpload(file.name, file.size)
          if (!signed.path || !signed.url) throw new Error(signed.msg ?? "Не удалось подготовить загрузку.")
          target = { path: signed.path, url: signed.url }
        }
        const body = new FormData()
        body.append("cacheControl", "31536000")
        body.append("", file)
        const result = await fetch(target.url, { method: "PUT", body })
        if (!result.ok) throw new Error("Не удалось загрузить файл.")
        input.path = target.path
      }
      const result = await save(input)
      setMessage(result.msg)
      if (result.ok) form.reset()
    } catch (error) { setMessage(error instanceof Error ? error.message : "Ошибка загрузки.") }
    finally { setBusy(false) }
  }
  return <form onSubmit={submit} style={{ display: "grid", gap: 12, padding: 20, border: "1px solid #e6d9c8", borderRadius: 20, background: "#fffaf2" }}>
    <h2>Добавить материал</h2>
    <label>Тип <select style={field} value={kind} onChange={e => setKind(e.target.value as MediaInput["kind"])} disabled={busy}><option value="photo">Фотография</option><option value="video">Видео</option><option value="audio">Аудиозапись</option></select></label>
    <label>Название <input style={field} name="title" maxLength={120} required /></label>
    <label>Категория <input style={field} name="category" maxLength={60} placeholder="Например: проповеди, молитвы, служение" /></label>
    <label>Описание <textarea style={field} name="description" maxLength={1000} rows={3} /></label>
    {kind === "video" ? <label>Ссылка на видео YouTube или TikTok <input style={field} type="url" name="link" required placeholder="https://…" /></label> : <label key={kind}>{kind === "photo" ? "Фото (JPEG, PNG, WebP, до 5 МБ)" : "Аудио (MP3, OGG, M4A, WAV, до 25 МБ)"}<input style={field} type="file" name="file" required accept={kind === "photo" ? "image/jpeg,image/png,image/webp" : ".mp3,.ogg,.oga,.m4a,.aac,.wav,.webm,.opus"} /></label>}
    <button className="chip chip--sage" disabled={busy} type="submit">{busy ? "Загружаем…" : "Опубликовать материал"}</button>
    <p role="status">{message}</p>
  </form>
}
