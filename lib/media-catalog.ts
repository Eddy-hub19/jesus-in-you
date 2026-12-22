import { db } from "./supabase"
import { MEDIA_PREFIX } from "./media-item"

// Read in stable pages so the catalogue can grow beyond the former 500-row limit.
export async function mediaRows() {
  const client = db()
  const rows: { key: string; value: string }[] = []
  const size = 500
  for (let start = 0; ; start += size) {
    const { data, error } = await client.from("site_texts").select("key,value")
      .like("key", MEDIA_PREFIX + "%").order("key", { ascending: true }).range(start, start + size - 1)
    if (error) throw new Error("Не удалось загрузить медиатеку.")
    const batch = (data ?? []) as { key: string; value: string }[]
    rows.push(...batch)
    if (batch.length < size) break
  }
  return rows
}

export function mediaPageNumber(value: string | undefined) {
  const n = Number(value)
  return Number.isSafeInteger(n) && n > 0 ? n : 1
}
