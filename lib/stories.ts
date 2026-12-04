import { db } from "./supabase"
import { STORY_FULL, STORY_PREVIEW } from "./texts"

import { MAX_STORIES, PLACES, THEMES, type Story } from "./story-types"
export { MAX_STORIES, type Story }

const DEF: Story = { art: "hill", place: "cards", theme: "peach", label: "История покаяния", title: "Как я встретил Иисуса", preview: STORY_PREVIEW, body: STORY_FULL }

/** Истории из базы. Пока админ ничего не сохранял, первая берётся из прежних текстов (story_preview / story_full). */
export async function getStories(): Promise<Story[]> {
  try {
    const { data, error } = await db().from("site_texts").select("key,value").in("key", ["stories", "story_preview", "story_full"])
    if (error) throw error
    const m = Object.fromEntries((data ?? []).map((r) => [r.key, String(r.value ?? "")]))
    if (m.stories) {
      const arr = JSON.parse(m.stories)
      if (Array.isArray(arr))
        return (arr as Story[])
          .filter((s) => s && s.title && s.body)
          .slice(0, MAX_STORIES)
          .map((s) => ({ ...s, art: s.art || "hill", place: PLACES.some(([k]) => k === s.place) ? s.place : "cards", theme: THEMES.some(([k]) => k === s.theme) ? s.theme : "peach" }))
    }
    return [{ ...DEF, preview: m.story_preview?.trim() || DEF.preview, body: m.story_full?.trim() || DEF.body }]
  } catch (e) {
    console.error("getStories failed:", e instanceof Error ? e.message : e)
    return [DEF]
  }
}
