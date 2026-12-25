export const TOUR_URL: string
export const TOUR_EVENT: string
export const REPLAY_KEY: string
export const INVITE_COUNT: string
export const REPLAY_TOPICS: readonly string[]
export const FIRST_DELAY: number
export const NEXT_DELAY: number
export const SESSION_DURATION: number
export type ReplayState = { index: number; dueAt: number; expiresAt: number }
export function isTourURL(url: URL, origin: string): boolean
export function cleanTourURL(url: URL): string
export function readReplay(storage: Storage, now?: number): ReplayState | null
export function beginReplay(storage: Storage, now?: number): void
export function stopReplay(storage: Storage): void
export function advanceReplay(storage: Storage, now?: number): ReplayState | null
