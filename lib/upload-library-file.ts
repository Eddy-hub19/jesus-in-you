import { signLibraryUpload } from "@/app/admin/media-upload"
import type { MediaKind } from "./media-upload"

const CHUNK = 6 * 1024 * 1024
type Saved = { path: string; url: string }
const encode = (s: string) => btoa(Array.from(new TextEncoder().encode(s), n => String.fromCharCode(n)).join(""))
function readSaved(key: string): Saved | null {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") } catch { return null }
}
function remember(key: string, value: Saved | null) {
  try { if (value) localStorage.setItem(key, JSON.stringify(value)); else localStorage.removeItem(key) } catch {}
}

export async function uploadLibraryFile(file: File, kind: MediaKind, progress: (percent: number) => void): Promise<string> {
  const key = "media-upload:" + JSON.stringify([kind, file.name, file.size, file.lastModified])
  let saved = readSaved(key)
  const signed = await signLibraryUpload(kind, file.name, file.size, saved?.path)
  if (!signed.path || !signed.token || !signed.endpoint || !signed.contentType) throw new Error(signed.error ?? "Ошибка подготовки загрузки.")
  const endpoint = signed.endpoint
  const headers = { "Tus-Resumable": "1.0.0", "x-signature": signed.token }
  const trusted = (url: string) => { try { const u = new URL(url); return u.origin === new URL(endpoint).origin && u.pathname.startsWith("/storage/v1/upload/resumable/") } catch { return false } }
  let url = saved?.path === signed.path && trusted(saved.url) ? saved.url : ""
  let offset = 0
  if (url) {
    const head = await fetch(url, { method: "HEAD", headers, redirect: "error" })
    if (head.ok) offset = Number(head.headers.get("Upload-Offset") ?? 0)
    else if (head.status === 404 || head.status === 410) url = ""
    else throw new Error("Не удалось продолжить загрузку. Попробуйте ещё раз.")
  }
  if (!url) {
    const meta = { bucketName: "site-media", objectName: signed.path, contentType: signed.contentType, cacheControl: "3600" }
    const response = await fetch(endpoint, { method: "POST", redirect: "error", headers: {
      ...headers, "Upload-Length": String(file.size), "Upload-Metadata": Object.entries(meta).map(([k,v]) => k + " " + encode(v)).join(","),
    } })
    const location = response.headers.get("Location")
    if (!response.ok || !location) throw new Error("Не удалось начать загрузку.")
    url = new URL(location, endpoint).href
    if (!trusted(url)) throw new Error("Некорректный адрес загрузки.")
    remember(key, { path: signed.path, url })
  }
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > file.size) throw new Error("Некорректное состояние загрузки.")
  while (offset < file.size) {
    progress(Math.round(offset / file.size * 100))
    const response = await fetch(url, { method: "PATCH", redirect: "error", headers: {
      ...headers, "Content-Type": "application/offset+octet-stream", "Upload-Offset": String(offset),
    }, body: file.slice(offset, Math.min(offset + CHUNK, file.size)) })
    const next = Number(response.headers.get("Upload-Offset"))
    if (!response.ok || !Number.isSafeInteger(next) || next <= offset || next > file.size) throw new Error("Загрузка прервалась. Повторите попытку для продолжения.")
    offset = next
  }
  progress(100)
  remember(key, null)
  return signed.path
}
