"use server"

import { randomUUID } from "crypto"
import { isAdmin } from "@/lib/auth"
import { db } from "@/lib/supabase"
import { LIBRARY_PATH, MEDIA_BUCKET, MEDIA_MAX_BYTES, mediaContentType, mediaExtension, type MediaKind } from "@/lib/media-upload"

export async function signLibraryUpload(kind: MediaKind, name: string, size: number, previous?: string) {
  if (!(await isAdmin())) return { error: "Войдите в админку заново." }
  if (!["photo", "audio", "video"].includes(kind) || !Number.isSafeInteger(size) || size <= 0 || size > MEDIA_MAX_BYTES)
    return { error: "Размер файла должен быть не больше 50 МБ." }
  const ext = mediaExtension(kind, name)
  if (!ext) return { error: "Неподдерживаемый формат файла." }
  try {
    const storage = db().storage
    const bucket = await storage.getBucket(MEDIA_BUCKET)
    if (bucket.error) {
      const created = await storage.createBucket(MEDIA_BUCKET, { public: true, fileSizeLimit: MEDIA_MAX_BYTES })
      if (created.error && (await storage.getBucket(MEDIA_BUCKET)).error) return { error: "Не удалось подготовить хранилище." }
    } else if (!bucket.data?.public) return { error: "Хранилище недоступно для публикации." }
    const path = previous && LIBRARY_PATH.test(previous) && previous.endsWith("." + ext) ? previous : "library/" + randomUUID() + "." + ext
    const signed = await storage.from(MEDIA_BUCKET).createSignedUploadUrl(path)
    if (signed.error || !signed.data?.token) return { error: "Не удалось подготовить загрузку." }
    const base = new URL(process.env.SUPABASE_URL!)
    if (base.hostname.endsWith(".supabase.co") && !base.hostname.includes(".storage.")) base.hostname = base.hostname.replace(".supabase.co", ".storage.supabase.co")
    return { path, token: signed.data.token, endpoint: base.origin + "/storage/v1/upload/resumable", contentType: mediaContentType(kind, ext) }
  } catch { return { error: "Не удалось подготовить загрузку." } }
}
