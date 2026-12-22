export type SermonDetails = { scripture: string; speaker: string; minutes: number | null }

export function sermonDetails(scripture: unknown, speaker: unknown, minutes: unknown): SermonDetails | undefined {
  const verse = String(scripture ?? "").trim().slice(0, 120)
  const author = String(speaker ?? "").trim().slice(0, 100)
  const raw = String(minutes ?? "").trim()
  const duration = raw && /^\d{1,3}$/.test(raw) ? Number(raw) : 0
  const validDuration = duration >= 1 && duration <= 600 ? duration : null
  return verse || author || validDuration ? { scripture: verse, speaker: author, minutes: validDuration } : undefined
}

export function sermonNotes(value: unknown): string {
  return typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim().slice(0, 20000) : ""
}
