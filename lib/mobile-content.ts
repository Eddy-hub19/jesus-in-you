const MEDIA_PREFIX = "media_item_"
const validMediaId = (id: unknown): id is string => typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)

type Row = { key: string; value: string }
const text = (value: unknown, limit: number) => typeof value === "string" ? value.trim().slice(0, limit) : ""

export function publicMedia(rows: Row[]) {
  return rows.flatMap(row => {
    try {
      const item = JSON.parse(row.value)
      if (!item || !validMediaId(item.id) || row.key !== MEDIA_PREFIX + item.id ||
        item.hidden !== false || !["photo", "video", "audio"].includes(item.kind)) return []
      const title = text(item.title, 120)
      if (!title) return []
      const sermon = item.kind !== "photo" && (item.sermon || item.category === "Проповеди")
      return [{
        id: item.id as string, kind: item.kind as "photo" | "video" | "audio", title,
        category: text(item.category, 60), description: text(item.description, 1000),
        created: text(item.created, 40),
        sermon: sermon ? {
          scripture: text(item.sermon?.scripture, 120),
          speaker: text(item.sermon?.speaker, 100),
          minutes: typeof item.sermon?.minutes === "number" && item.sermon.minutes >= 1 && item.sermon.minutes <= 600 ? item.sermon.minutes : null,
          notes: text(item.notes, 20000),
        } : null,
      }]
    } catch { return [] }
  }).sort((a,b) => b.created.localeCompare(a.created)).slice(0, 100)
}
