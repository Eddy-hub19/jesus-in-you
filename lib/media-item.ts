import { db } from "./supabase"
import type { MediaInput } from "@/components/MediaForm"

export const MEDIA_PREFIX = "media_item_"
export const validMediaId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)
export type MediaRecord = MediaInput & { id: string; url: string; hidden: boolean; created: string }

export async function getMediaItem(id: string): Promise<MediaRecord | null> {
  if (!validMediaId(id)) return null
  const { data, error } = await db().from("site_texts").select("value").eq("key", MEDIA_PREFIX + id).maybeSingle()
  if (error) throw new Error("Не удалось загрузить материал.")
  if (!data?.value) return null
  try {
    const item = JSON.parse(String(data.value)) as MediaRecord
    if (item.id !== id || !["photo", "video", "audio"].includes(item.kind) || typeof item.title !== "string" || typeof item.url !== "string") return null
    return item
  } catch { return null }
}
