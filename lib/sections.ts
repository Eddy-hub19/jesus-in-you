import { db } from "./supabase"
import { MAX_SECTIONS, PLACES, POST_THEMES, SEC_THEMES, type PostTheme, type Section } from "./story-types"

/** Свои текстовые секции из базы (до MAX_SECTIONS). */
export async function getSections(): Promise<Section[]> {
  try {
    const { data, error } = await db().from("site_texts").select("value").eq("key", "sections").maybeSingle()
    if (error) throw error
    const arr = data?.value ? JSON.parse(String(data.value)) : []
    if (!Array.isArray(arr)) return []
    return (arr as Section[])
      .filter((x) => x && x.title && x.body)
      .slice(0, MAX_SECTIONS)
      .map((x) => ({ title: x.title, body: x.body, place: PLACES.some(([k]) => k === x.place) ? x.place : "about", theme: SEC_THEMES.some(([k]) => k === x.theme) ? x.theme : "plain" }))
  } catch (e) {
    console.error("getSections failed:", e instanceof Error ? e.message : e)
    return []
  }
}

/** Цвет карточек блога (ключ blog_theme). */
export async function getBlogTheme(): Promise<PostTheme> {
  try {
    const { data } = await db().from("site_texts").select("value").eq("key", "blog_theme").maybeSingle()
    const v = String(data?.value ?? "")
    return POST_THEMES.some(([k]) => k === v) ? (v as PostTheme) : "plain"
  } catch {
    return "plain"
  }
}
