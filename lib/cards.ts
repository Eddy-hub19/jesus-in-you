import { db } from "./supabase"

import type { Block } from "./posts"

// content + slug: у блока есть своя страница /b/<slug>; тогда link игнорируется.
export type Card = { title: string; text: string; link: string; art: string; artImg?: { path: string; url: string }; slug?: string; content?: Block[] }

// Значения по умолчанию = прежние три блока. Если админ раньше правил card1_*…card3_*, берём его тексты.
const DEF: Card[] = [
  { title: "История покаяния", text: "Как Бог изменил мою жизнь.", link: "#story", art: "story" },
  { title: "Откровения", text: "Библия на каждый день. Просто и применимо.", link: "#lessons", art: "book" },
  { title: "Моё служение", text: "Люди, проекты и возможности послужить вместе.", link: "#ministry", art: "hands" },
]
const OLD = ["card1_title", "card1_text", "card2_title", "card2_text", "card3_title", "card3_text"]

export const validLink = (l: string) => /^(#[\w-]*|\/(?!\/)[^\s]*|https?:\/\/[^\s]+)$/i.test(l)

export async function getCards(): Promise<Card[]> {
  try {
    const { data, error } = await db().from("site_texts").select("key,value").in("key", ["cards", ...OLD])
    if (error) throw error
    const m = Object.fromEntries((data ?? []).map((r) => [r.key, String(r.value ?? "")]))
    if (m.cards) {
      const arr = JSON.parse(m.cards)
      if (Array.isArray(arr))
        return (arr as Card[])
          .filter((c) => c && c.title && ((c.slug && c.content?.length) || validLink(c.link)))
          .slice(0, 12)
          .map((c) => (c.slug && c.content?.length ? { ...c, link: `/b/${c.slug}` } : c))
    }
    return DEF.map((c, i) => ({ ...c, title: m[`card${i + 1}_title`]?.trim() || c.title, text: m[`card${i + 1}_text`]?.trim() || c.text }))
  } catch (e) {
    console.error("getCards failed:", e instanceof Error ? e.message : e)
    return DEF
  }
}

// c × r — размер плитки в ячейках сетки 6 колонок (c: 2–6 по ширине, r: 2–6 по высоте)
export type Photo = { path: string; url: string; c: number; r: number }
const clampN = (v: unknown, d: number) => (Number.isInteger(v) && (v as number) >= 2 && (v as number) <= 6 ? (v as number) : d)

/** Фото блока «Служение». null = админ ещё ничего не сохранял (на сайте картинка по умолчанию); [] = фото убрали, блок без картинки. */
export async function getMinistryPhotos(): Promise<Photo[] | null> {
  try {
    const { data, error } = await db().from("site_texts").select("value").eq("key", "ministry_photos").maybeSingle()
    if (error) throw error
    if (data?.value == null) return null
    const arr = JSON.parse(data.value || "[]")
    if (!Array.isArray(arr)) return null
    return arr
      .filter((p) => p && typeof p.url === "string" && typeof p.path === "string")
      .slice(0, 10)
      .map((p, i) => ({ path: p.path, url: p.url, c: clampN(p.c, i === 0 ? 6 : 3), r: clampN(p.r, i === 0 ? 6 : 3) }))
  } catch (e) {
    console.error("getMinistryPhotos failed:", e instanceof Error ? e.message : e)
    return null
  }
}
