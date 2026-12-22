import words from "./daily-words.json"

export type DailyWord = (typeof words)[number] & { date: string }

const DAY = 86_400_000
const START = Date.parse("2026-12-20T00:00:00Z")
const italyDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit",
})

export function todayInItaly(now = new Date()): string {
  const parts = Object.fromEntries(italyDate.formatToParts(now).map(p => [p.type, p.value]))
  return parts.year + "-" + parts.month + "-" + parts.day
}

function dayNumber(date: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const ms = Date.parse(date + "T00:00:00Z")
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== date) return null
  return Math.round((ms - START) / DAY)
}

export function getDailyWord(date: string, today = todayInItaly()): DailyWord | null {
  const n = dayNumber(date)
  const last = dayNumber(today)
  if (n === null || last === null || n < 0 || n > last) return null
  return { ...words[n % words.length], date }
}

export function publishedWords(limit: number, offset = 0, today = todayInItaly()): DailyWord[] {
  const last = dayNumber(today)
  if (last === null || last < 0) return []
  const result: DailyWord[] = []
  for (let n = last - offset; n >= 0 && result.length < limit; n--) {
    const date = new Date(START + n * DAY).toISOString().slice(0, 10)
    const word = getDailyWord(date, today)
    if (word) result.push(word)
  }
  return result
}

export function publishedCount(today = todayInItaly()): number {
  return Math.max(0, (dayNumber(today) ?? -1) + 1)
}

export function displayWordDate(date: string): string {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(date + "T12:00:00Z"))
}
