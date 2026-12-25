// The tour is replayable without touching the visitor's account or saved settings.
export const TOUR_URL = "/?tour=1#site-tour"
export const TOUR_EVENT = "ci-tour-replay"
export const REPLAY_KEY = "christinyou-guide-tour-replay-v1"
export const INVITE_COUNT = "christinyou-guide-session-invites-v1"
export const REPLAY_TOPICS = ["quiz", "daily", "bible", "prayer", "community"]
export const FIRST_DELAY = 8000
export const NEXT_DELAY = 50000
export const SESSION_DURATION = 15 * 60 * 1000

export function isTourURL(url, origin) {
  return url.origin === origin && url.pathname === "/" && url.searchParams.get("tour") === "1"
}

export function cleanTourURL(url) {
  const clean = new URL(url.href)
  clean.searchParams.delete("tour")
  if (clean.hash === "#site-tour") clean.hash = ""
  return clean.pathname + clean.search + clean.hash
}

export function readReplay(storage, now = Date.now()) {
  try {
    const value = JSON.parse(storage.getItem(REPLAY_KEY) || "null")
    if (!value || !Number.isInteger(value.index) || value.index < 0 ||
        value.index >= REPLAY_TOPICS.length || !Number.isFinite(value.dueAt) ||
        !Number.isFinite(value.expiresAt) || value.expiresAt <= now ||
        value.dueAt >= value.expiresAt) return null
    return value
  } catch { return null }
}

export function beginReplay(storage, now = Date.now()) {
  try {
    // Suppress unrelated random invitations while/after the guided sequence.
    // The permanent preference, position, diary and learning progress are separate.
    storage.setItem(INVITE_COUNT, "3")
    storage.setItem(REPLAY_KEY, JSON.stringify({
      index: 0, dueAt: now + FIRST_DELAY, expiresAt: now + SESSION_DURATION
    }))
  } catch {}
}

export function stopReplay(storage) {
  try { storage.removeItem(REPLAY_KEY) } catch {}
}

export function advanceReplay(storage, now = Date.now()) {
  const value = readReplay(storage, now)
  if (!value || value.index + 1 >= REPLAY_TOPICS.length || now + NEXT_DELAY >= value.expiresAt) {
    stopReplay(storage)
    return null
  }
  const next = { ...value, index: value.index + 1, dueAt: now + NEXT_DELAY }
  try { storage.setItem(REPLAY_KEY, JSON.stringify(next)); return next } catch { return null }
}
