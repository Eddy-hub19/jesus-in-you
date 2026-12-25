"use client"

import { useState, type FormEvent } from "react"
import type { SermonDetails } from "@/lib/media-metadata"
import { MEDIA_MAX_BYTES, mediaExtension, type MediaKind } from "@/lib/media-upload"
import { uploadLibraryFile } from "@/lib/upload-library-file"

export type MediaInput = { kind: MediaKind; title: string; category: string; description: string; path: string; link: string; hidden?: boolean; featured?: boolean; sermon?: SermonDetails; notes?: string }
const field = { display: "block", width: "100%", padding: 10, border: "1px solid #d9cdbd", borderRadius: 10, background: "#fffdf9", color: "#2e2925" }

export function MediaForm({ save, sermonMode = false }: { save: (input: MediaInput) => Promise<{ ok?: boolean; msg: string }>; sermonMode?: boolean }) {
  const [kind, setKind] = useState<MediaKind>(sermonMode ? "video" : "photo")
  const [external, setExternal] = useState(sermonMode)
  const [sermon, setSermon] = useState(sermonMode)
  const [draft, setDraft] = useState(sermonMode)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState("")
  const [message, setMessage] = useState("")
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const input: MediaInput = { kind, title: String(data.get("title") ?? "").trim(), category: String(data.get("category") ?? ""), description: String(data.get("description") ?? ""), path: "", link: String(data.get("link") ?? ""), hidden: draft, featured: data.get("featured") === "on" }
    if (sermon) {
      input.notes = String(data.get("notes") ?? "")
      input.sermon = { scripture: String(data.get("scripture") ?? ""), speaker: String(data.get("speaker") ?? ""), minutes: data.get("minutes") ? Number(data.get("minutes")) : null, series: String(data.get("series") ?? ""), part: Number(data.get("part")) || undefined, eventDate: String(data.get("eventDate") ?? ""), eventPlace: String(data.get("eventPlace") ?? ""), eventType: String(data.get("eventType") ?? "") }
    }
    const files = data.getAll("file").filter((f): f is File => f instanceof File && f.size > 0)
    const needsFile = kind !== "video" || !external
    if (!input.title) return setMessage("Введите название.")
    if (needsFile && (!files.length || files.some(f => f.size > MEDIA_MAX_BYTES || !mediaExtension(kind, f.name)))) return setMessage("Выберите поддерживаемые файлы до 50 МБ каждый.")
    setBusy(true); setMessage("")
    let completed = 0
    try {
      for (const [i, file] of (needsFile ? files : [null]).entries()) {
        const path = file ? await uploadLibraryFile(file, kind, n => setProgress(`Файл ${i + 1} из ${files.length} · ${n}%`)) : ""
        const result = await save({ ...input, path, title: files.length > 1 && file ? input.title + " · " + file.name.replace(/\.[^.]+$/, "") : input.title })
        if (!result.ok) throw new Error(result.msg)
        completed++
      }
      setMessage(draft ? "Черновики сохранены." : "Материалы опубликованы.")
      form.reset()
    } catch (error) {
      setMessage((completed ? `Сохранено: ${completed}. ` : "") + (error instanceof Error ? error.message : "Ошибка загрузки."))
    } finally { setBusy(false); setProgress("") }
  }
  return <form onSubmit={submit} style={{ display: "grid", gap: 12, padding: 20, border: "1px solid #e6d9c8", borderRadius: 20, background: "#fffaf2" }}>
    <h2>{sermon ? "Добавить проповедь" : "Добавить материал"}</h2>
    <label><input type="checkbox" checked={sermon} onChange={e => setSermon(e.target.checked)} disabled={busy || kind === "photo"} /> Это проповедь</label>
    <label>Тип <select style={field} value={kind} onChange={e => { const k = e.target.value as MediaKind; setKind(k); if (k === "photo") setSermon(false) }} disabled={busy}><option value="photo">Фотография</option><option value="video">Видео</option><option value="audio">Аудиозапись</option></select></label>
    <label>Название <input style={field} name="title" maxLength={120} required /></label>
    <label>Категория <input style={field} name="category" list="media-categories" defaultValue={sermonMode ? "Проповеди" : ""} maxLength={60} /></label>
    {kind!=="photo"&&<small>Для учебного урока используй категорию из раздела «Как добавить запись этого урока», например <code>Урок: academy:union:0</code>.</small>}
    <datalist id="media-categories">{["Молитвы","Причастие","Проповеди","Прославление","Свидетельства","Аудиоистория служения"].map(c => <option key={c} value={c} />)}</datalist>
    <label>Описание или текст размышления <textarea style={field} name="description" maxLength={1000} rows={5} /></label>
    {kind === "video" && <label><input type="checkbox" checked={external} onChange={e => setExternal(e.target.checked)} disabled={busy} /> Использовать ссылку YouTube или TikTok</label>}
    {kind === "video" && external ? <label>Ссылка на видео <input style={field} type="url" name="link" required placeholder="https://…" /></label> :
      <label>{kind === "photo" ? "Фотографии (можно выбрать несколько)" : kind === "audio" ? "Аудиозапись" : "Видео"} · до 50 МБ на файл
        <input key={kind} style={field} type="file" name="file" required multiple={kind === "photo"} accept={kind === "photo" ? ".jpg,.jpeg,.png,.webp" : kind === "audio" ? ".mp3,.ogg,.oga,.m4a,.aac,.wav,.webm,.opus" : ".mp4,.mov,.webm"} />
      </label>}
    {sermon && <fieldset style={{ display: "grid", gap: 10, border: "1px solid #d9cdbd", borderRadius: 12 }}>
      <legend>Данные проповеди</legend>
      <label>Место Писания <input style={field} name="scripture" maxLength={120} /></label>
      <label>Проповедник <input style={field} name="speaker" maxLength={100} /></label>
      <label>Серия проповедей <input style={field} name="series" maxLength={120} placeholder="Одинаковое название для всей серии" /></label>
      <label>Номер в серии <input style={field} name="part" type="number" min={1} max={999} /></label>
      <label>Дата служения <input style={field} name="eventDate" type="date" /></label>
      <label>Место служения <input style={field} name="eventPlace" maxLength={120} /></label>
      <label>Событие <select style={field} name="eventType"><option value="">Не указано</option>{["Богослужение","Встреча","Конференция","Другое"].map(t=><option key={t}>{t}</option>)}</select></label>
      <label>Конспект <textarea style={field} name="notes" maxLength={20000} rows={8} /></label>
      <label>Длительность в минутах <input style={field} name="minutes" type="number" min={1} max={600} step={1} /></label>
    </fieldset>}
    {kind === "audio" && <label><input type="checkbox" name="featured" /> Показывать аудиозапись на главной</label>}
    <label><input type="checkbox" checked={draft} onChange={e => setDraft(e.target.checked)} disabled={busy} /> Сохранить как черновик</label>
    {draft && <p>Файл в публичном хранилище доступен по прямой ссылке.</p>}
    <button className="chip chip--sage" disabled={busy} type="submit">{busy ? progress || "Сохраняем…" : draft ? "Сохранить черновик" : "Опубликовать материал"}</button>
    <p role="status">{message}</p>
  </form>
}
