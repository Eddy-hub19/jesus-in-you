import { db } from "./supabase"

/** Голосовое приветствие на главной. Хранится в site_texts под ключом "greeting". */
export type Greeting = { path: string; url: string; size: number; title: string; caption: string; peaks: number[] }
export const MAX_AUDIO_MB = 25
export const MAX_AUDIO_BYTES = MAX_AUDIO_MB * 1024 * 1024

export async function getGreeting(): Promise<Greeting | null> {
  try {
    const { data, error } = await db().from("site_texts").select("value").eq("key", "greeting").maybeSingle()
    if (error) throw error
    const g = data?.value ? JSON.parse(String(data.value)) : null
    if (!g?.url) return null
    return { path: String(g.path ?? ""), url: String(g.url), size: Number(g.size) || 0, title: String(g.title ?? ""), caption: String(g.caption ?? ""), peaks: Array.isArray(g.peaks) ? g.peaks.map(Number).filter((n: number) => n >= 0 && n <= 1) : [] }
  } catch (e) {
    console.error("getGreeting failed:", e instanceof Error ? e.message : e)
    return null
  }
}
