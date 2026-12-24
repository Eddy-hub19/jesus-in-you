export type SermonDetails = { scripture: string; speaker: string; minutes: number | null; series?: string; part?: number; eventDate?: string; eventPlace?: string; eventType?: string }

export function sermonDetails(scripture: unknown, speaker: unknown, minutes: unknown): SermonDetails | undefined {
  const verse = String(scripture ?? "").trim().slice(0, 120)
  const author = String(speaker ?? "").trim().slice(0, 100)
  const raw = String(minutes ?? "").trim()
  const duration = raw && /^\d{1,3}$/.test(raw) ? Number(raw) : 0
  const validDuration = duration >= 1 && duration <= 600 ? duration : null
  return verse || author || validDuration ? { scripture: verse, speaker: author, minutes: validDuration } : undefined
}

export function extendedSermonDetails(base: SermonDetails | undefined, series: unknown, part: unknown, eventDate: unknown, eventPlace: unknown, eventType?: unknown): SermonDetails {
  const result: SermonDetails = { ...(base ?? { scripture: "", speaker: "", minutes: null }) }
  const name = typeof series === "string" ? series.trim().slice(0,120) : ""
  const order = /^\d{1,3}$/.test(String(part ?? "")) ? Number(part) : 0
  const date = typeof eventDate === "string" ? eventDate.trim() : ""
  const place = typeof eventPlace === "string" ? eventPlace.trim().slice(0,120) : ""
  if (name) result.series = name
  if (name && order > 0) result.part = order
  if (/^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date) result.eventDate = date
  if (place) result.eventPlace = place
  if (typeof eventType === "string" && ["Богослужение","Встреча","Конференция","Другое"].includes(eventType)) result.eventType = eventType
  return result
}

export function sermonNotes(value: unknown): string {
  return typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim().slice(0, 20000) : ""
}
