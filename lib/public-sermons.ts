import { mediaRows } from "./media-catalog"
import { MEDIA_PREFIX, validMediaId, type MediaRecord } from "./media-item"
import { extendedSermonDetails, sermonDetails, sermonNotes } from "./media-metadata"
import type { SermonEntry } from "./sermon-series"

export async function publicSermons(): Promise<SermonEntry[]> {
  try {
    const rows = await mediaRows()
    return rows.flatMap(row => {
      try {
        const m = JSON.parse(row.value) as MediaRecord
        if (!m || !validMediaId(m.id) || row.key !== MEDIA_PREFIX + m.id || m.hidden || (m.kind !== "audio" && m.kind !== "video") || typeof m.title !== "string" || (!m.sermon && m.category !== "Проповеди")) return []
        const s = m.sermon
        const sermon = extendedSermonDetails(sermonDetails(s?.scripture,s?.speaker,s?.minutes),s?.series,s?.part,s?.eventDate,s?.eventPlace,s?.eventType)
        return [{id:m.id,title:m.title,kind:m.kind,description:String(m.description ?? ""),notes:sermonNotes(m.notes),created:String(m.created ?? ""),sermon}]
      } catch { return [] }
    }).sort((a,b) => b.created.localeCompare(a.created))
  } catch { return [] }
}
