"use client"

import { useState, type FormEvent } from "react"
import type { SermonDetails } from "@/lib/media-metadata"
import { signUploads, signGreetingUpload } from "@/app/admin/actions"

export type MediaInput = { kind: "photo" | "video" | "audio"; title: string; category: string; description: string; path: string; link: string; hidden?: boolean; sermon?: SermonDetails; notes?: string }
const field = { display: "block", width: "100%", padding: 10, border: "1px solid #d9cdbd", borderRadius: 10, background: "#fffdf9", color: "#2e2925" }

export function MediaForm({ save, sermonMode = false }: { save: (input: MediaInput) => Promise<{ ok?: boolean; msg: string }>; sermonMode?: boolean }) {
  const [kind, setKind] = useState<MediaInput["kind"]>(sermonMode ? "video" : "photo")
  const [sermon, setSermon] = useState(sermonMode)
  const [draft, setDraft] = useState(sermonMode)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const file = data.get("file")
    const input: MediaInput = { kind, title: String(data.get("title") ?? ""), category: String(data.get("category") ?? ""), description: String(data.get("description") ?? ""), path: "", link: String(data.get("link") ?? ""), hidden: draft }
    if (sermon) input.notes = String(data.get("notes") ?? "")
    if (sermon) input.sermon = { scripture: String(data.get("scripture") ?? ""), speaker: String(data.get("speaker") ?? ""), minutes: data.get("minutes") ? Number(data.get("minutes")) : null }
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
    <h2>{sermon ? "Добавить проповедь" : "Добавить материал"}</h2>
    <label><input type="checkbox" checked={sermon} onChange={e => { setSermon(e.target.checked); if (e.target.checked && kind === "photo") setKind("video") }} disabled={busy} /> Это проповедь</label>
    <label>Тип <select style={field} value={kind} onChange={e => { const next = e.target.value as MediaInput["kind"]; setKind(next); if (next === "photo") setSermon(false) }} disabled={busy}><option value="photo">Фотография</option><option value="video">Видео</option><option value="audio">Аудиозапись</option></select></label>
    <label>Название <input style={field} name="title" maxLength={120} required /></label>
    <label>Категория <input key={sermon ? "sermon" : "general"} style={field} name="category" defaultValue={sermon ? "Проповеди" : ""} maxLength={60} placeholder="Например: молитвы, служение" /></label>
    <label>Описание <textarea style={field} name="description" maxLength={1000} rows={3} /></label>
    {kind === "video" ? <label>Ссылка на видео YouTube или TikTok <input style={field} type="url" name="link" required placeholder="https://…" /></label> : <label key={kind}>{kind === "photo" ? "Фото (JPEG, PNG, WebP, до 5 МБ)" : "Аудио (MP3, OGG, M4A, WAV, до 25 МБ)"}<input style={field} type="file" name="file" required accept={kind === "photo" ? "image/jpeg,image/png,image/webp" : ".mp3,.ogg,.oga,.m4a,.aac,.wav,.webm,.opus"} /></label>}
    {sermon && <fieldset style={{ display: "grid", gap: 10, border: "1px solid #d9cdbd", borderRadius: 12 }}>
      <legend>Данные проповеди</legend>
      <label>Место Писания <input style={field} name="scripture" maxLength={120} placeholder="Например: Рим. 8:12–17" /></label>
      <label>Проповедник <input style={field} name="speaker" maxLength={100} /></label>
      <label>Конспект проповеди <textarea style={field} name="notes" maxLength={20000} rows={8} placeholder="Основные мысли, пункты и применение" /></label>
      <label>Длительность в минутах <input style={field} name="minutes" type="number" min={1} max={600} step={1} /></label>
    </fieldset>}
    <label><input type="checkbox" checked={draft} onChange={e => setDraft(e.target.checked)} disabled={busy} /> Сохранить как черновик</label>
    {draft && <p>Черновик скрыт из каталога. Загруженный файл остаётся доступен по прямой ссылке.</p>}
    <button className="chip chip--sage" disabled={busy} type="submit">{busy ? "Загружаем…" : draft ? "Сохранить черновик" : "Опубликовать материал"}</button>
    <p role="status">{message}</p>
  </form>
}
