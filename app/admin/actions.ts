"use server"

import { revalidatePath } from "next/cache"
import { randomUUID } from "crypto"
import { createSession, destroySession, isAdmin, checkCredentials, throttle } from "@/lib/auth"
import { FIELDS } from "@/lib/texts"
import { db } from "@/lib/supabase"
import { ARTS } from "@/components/CardArt"
import { getCards, getMinistryPhotos, validLink, type Card, type Photo } from "@/lib/cards"
import { revalidateBlog, textToHtml, type Block } from "@/lib/posts"

export type State = { ok?: boolean; msg?: string } | null

export async function login(_: State, fd: FormData): Promise<State> {
  const t = await throttle()
  if (t.blocked) return { msg: "Слишком много попыток. Попробуйте позже." }
  const user = String(fd.get("username") ?? "").slice(0, 200)
  const pw = String(fd.get("password") ?? "").slice(0, 500)
  const c = process.env.ADMIN_PASSWORD ? checkCredentials(user, pw) : null
  if (!c?.ok) {
    // в журнал (не пользователю): что именно не совпало, без самих значений
    console.warn("admin login failed:", c ? { loginOk: c.userOk, passwordOk: c.passOk, loginConfigured: c.userConfigured } : "ADMIN_PASSWORD не задан")
    await t.fail()
    return { msg: "Неверный логин или пароль." }
  }
  await t.reset()
  await createSession()
  revalidatePath("/admin")
  return { ok: true }
}

export async function logout() {
  await destroySession()
  revalidatePath("/admin")
}

export async function save(_: State, fd: FormData): Promise<State> {
  if (!(await isAdmin())) return { msg: "Сессия истекла. Войдите заново." }
  const rows = FIELDS.map((f) => ({
    key: f.key,
    value: String(fd.get(f.key) ?? "").replace(/\r\n/g, "\n").trim(),
    updated_at: new Date().toISOString(),
  }))
  const { error } = await db().from("site_texts").upsert(rows, { onConflict: "key" })
  if (error) {
    console.error("save failed:", error.message)
    return { msg: "Не удалось сохранить. Проверьте подключение к базе." }
  }
  revalidatePath("/")
  revalidatePath("/admin")
  return { ok: true, msg: "Сохранено. Сайт обновлён." }
}

// ---------- Посты ----------
const BUCKET = "telegram-media"
const MAX_IMG = 5 * 1024 * 1024
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }
const PATH_RE = /^manual\/[0-9a-f-]{36}\.(jpg|png|webp)$/
const NO = "Сессия истекла. Войдите заново."

function done() {
  revalidateBlog()
  revalidatePath("/admin")
}

/** Шаг 1 загрузки: выдаёт подписанные ссылки, фото уходят в Storage напрямую из браузера (лимит тела запроса на хостинге ~4.5 МБ). */
export async function signUploads(files: { type: string; size: number }[], folder: "manual" | "ministry" | "blocks" = "manual"): Promise<{ msg?: string; items?: { path: string; url: string }[] }> {
  if (!(await isAdmin())) return { msg: NO }
  if (!Array.isArray(files) || files.length < 1 || files.length > 40) return { msg: "Слишком много изображений за раз." }
  const items: { path: string; url: string }[] = []
  for (const f of files) {
    if (!EXT[f?.type]) return { msg: "Допустимы только jpeg, png и webp." }
    if (!(f.size > 0 && f.size <= MAX_IMG)) return { msg: "Каждое изображение — не больше 5 МБ." }
    const path = `${["ministry", "blocks"].includes(folder) ? folder : "manual"}/${randomUUID()}.${EXT[f.type]}`
    const { data, error } = await db().storage.from(BUCKET).createSignedUploadUrl(path)
    if (error || !data) return { msg: "Не удалось подготовить загрузку." }
    items.push({ path, url: data.signedUrl })
  }
  return { items }
}

type InBlock = { t: "text"; v: string } | { t: "img"; path: string }

/** Шаг 2: создаёт (без id) или обновляет ручной пост. Всё проверяется заново на сервере. */
export async function savePost(input: { id?: number; title: string; date: string; blocks: InBlock[] }): Promise<{ ok?: boolean; msg?: string }> {
  if (!(await isAdmin())) return { msg: NO }
  if (input.id != null && !(Number.isSafeInteger(input.id) && input.id > 0)) return { msg: "Некорректный пост." }
  const s = db()
  const title = String(input?.title ?? "").trim().slice(0, 200)
  const at = new Date(input?.date)
  if (isNaN(+at) || at.getFullYear() < 2000 || +at > Date.now() + 366 * 864e5) return { msg: "Некорректная дата публикации." }
  if (!Array.isArray(input.blocks) || input.blocks.length > 60) return { msg: "Некорректное содержимое поста." }

  const blocks: Block[] = []
  let chars = 0
  for (const b of input.blocks) {
    if (b?.t === "text") {
      const v = String(b.v ?? "").replace(/\r\n/g, "\n").trim()
      chars += v.length
      if (v) blocks.push({ t: "text", v })
    } else if (b?.t === "img" && PATH_RE.test(String(b.path))) {
      blocks.push({ t: "img", path: b.path, url: s.storage.from(BUCKET).getPublicUrl(b.path).data.publicUrl })
    } else return { msg: "Некорректный блок." }
  }
  const imgs = blocks.filter((b) => b.t === "img")
  if (!blocks.length) return { msg: "Добавьте текст или фото." }
  if (imgs.length > 10) return { msg: "Не больше 10 изображений." }
  if (chars > 50000) return { msg: "Слишком длинный текст." }

  // Файлы должны реально лежать в Storage (а не быть выдуманным путём).
  for (const b of imgs) {
    if (!(await s.storage.from(BUCKET).exists(b.path))) return { msg: "Изображение не загрузилось. Попробуйте ещё раз." }
  }

  let old: Block[] = []
  if (input.id != null) {
    const { data } = await s.from("posts").select("source,blocks").eq("id", input.id).maybeSingle()
    if (!data || data.source !== "manual") return { msg: "Пост не найден или не является ручным." }
    old = data.blocks ?? []
  }

  const row = {
    source: "manual",
    title: title || null,
    posted_at: at.toISOString(),
    blocks,
    text_html: blocks.filter((b) => b.t === "text").map((b) => textToHtml(b.v)).join("\n\n"),
    media: imgs.map((b) => ({ type: "photo", url: b.url, path: b.path })),
    chat_id: null,
    message_id: null,
    media_group_id: null,
    telegram_url: null,
    ...(input.id != null ? { edited_at: new Date().toISOString() } : {}),
  }
  const { error } = input.id != null ? await s.from("posts").update(row).eq("id", input.id) : await s.from("posts").insert(row)
  if (error) {
    console.error("savePost failed:", error.message)
    return { msg: "Не удалось сохранить пост." }
  }
  // Удалённые при правке фото чистим из Storage.
  const keep = new Set(imgs.map((b) => b.path))
  const gone = old.flatMap((b) => (b.t === "img" && !keep.has(b.path) ? [b.path] : []))
  if (gone.length) await s.storage.from(BUCKET).remove(gone)
  done()
  return { ok: true }
}

const ids = (fd: FormData) => String(fd.get("ids") ?? "").split(",").map(Number).filter((n) => Number.isSafeInteger(n) && n > 0)

/** «Удалить с сайта» / «Вернуть на сайт»: только is_hidden, строка остаётся. */
export async function setHidden(fd: FormData) {
  if (!(await isAdmin())) return
  const list = ids(fd)
  if (!list.length) return
  const { error } = await db().from("posts").update({ is_hidden: fd.get("hide") === "1" }).in("id", list)
  if (error) console.error("setHidden failed:", error.message)
  done()
}

/** Только ручные посты: удаляет строку и файлы из Storage. */
export async function deletePost(fd: FormData) {
  if (!(await isAdmin())) return
  const [id] = ids(fd)
  if (!id) return
  const s = db()
  const { data } = await s.from("posts").select("source,media").eq("id", id).maybeSingle()
  if (!data || data.source !== "manual") return
  const paths = ((data.media ?? []) as { path?: string }[]).flatMap((m) => (m.path && PATH_RE.test(m.path) ? [m.path] : []))
  if (paths.length) await s.storage.from(BUCKET).remove(paths)
  const { error } = await s.from("posts").delete().eq("id", id).eq("source", "manual")
  if (error) console.error("deletePost failed:", error.message)
  done()
}

// ---------- Блоки под главным экраном (+ их страницы /b/<slug>) ----------
const BLK_RE = /^blocks\/[0-9a-f-]{36}\.(jpg|png|webp)$/
const SLUG_RE = /^[a-z0-9-]{1,60}$/
const RU: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch", ы: "y", э: "e", ю: "yu", я: "ya" }
const slugify = (t: string) => [...t.toLowerCase()].map((c) => RU[c] ?? c).join("").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "blok"
const paths = (cs: Card[]) => cs.flatMap((c) => [...(c.content ?? []).flatMap((b) => (b.t === "img" ? [b.path] : [])), ...(c.artImg ? [c.artImg.path] : [])])

type InCard = Omit<Card, "content" | "artImg"> & { content?: InBlock[]; artPath?: string }

export async function saveCards(input: InCard[]): Promise<{ ok?: boolean; msg?: string; cards?: Card[] }> {
  if (!(await isAdmin())) return { msg: NO }
  if (!Array.isArray(input) || input.length > 12) return { msg: "Не больше 12 блоков." }
  const s = db()
  const old = await getCards()
  const used = new Set<string>()
  const cards: Card[] = []
  for (const c of input) {
    const title = String(c?.title ?? "").trim().slice(0, 80)
    const text = String(c?.text ?? "").trim().slice(0, 300)
    const link = String(c?.link ?? "").trim()
    let art = ARTS.some((a) => a.kind === c?.art) || c?.art === "custom" ? c.art : "spark"
    if (!title) return { msg: "У каждого блока должно быть название." }
    // своя иллюстрация
    let artImg: Card["artImg"]
    if (art === "custom") {
      const ap = String(c.artPath ?? "")
      if (!BLK_RE.test(ap)) return { msg: `У блока «${title}» выбрана своя картинка, но она не загружена.` }
      if (!(await s.storage.from(BUCKET).exists(ap))) return { msg: "Изображение не загрузилось. Попробуйте ещё раз." }
      artImg = { path: ap, url: s.storage.from(BUCKET).getPublicUrl(ap).data.publicUrl }
    }

    const content: Block[] = []
    let chars = 0
    for (const b of Array.isArray(c.content) ? c.content : []) {
      if (b?.t === "text") {
        const v = String(b.v ?? "").replace(/\r\n/g, "\n").trim()
        chars += v.length
        if (v) content.push({ t: "text", v })
      } else if (b?.t === "img" && BLK_RE.test(String(b.path))) {
        if (!(await s.storage.from(BUCKET).exists(b.path))) return { msg: "Изображение не загрузилось. Попробуйте ещё раз." }
        content.push({ t: "img", path: b.path, url: s.storage.from(BUCKET).getPublicUrl(b.path).data.publicUrl })
      } else return { msg: "Некорректное содержимое блока." }
    }
    if (content.filter((b) => b.t === "img").length > 10 || chars > 50000) return { msg: `Страница блока «${title}» слишком большая.` }

    if (content.length) {
      let slug = SLUG_RE.test(String(c.slug ?? "")) && !used.has(c.slug!) ? c.slug! : slugify(title)
      const base = slug
      for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`
      used.add(slug)
      cards.push({ title, text, link: "", art, ...(artImg ? { artImg } : {}), slug, content })
    } else {
      if (!validLink(link)) return { msg: `У блока «${title}» нет страницы, нужна ссылка: #якорь, /путь или https://…` }
      cards.push({ title, text, link, art, ...(artImg ? { artImg } : {}) })
    }
  }
  const { error } = await s.from("site_texts").upsert({ key: "cards", value: JSON.stringify(cards), updated_at: new Date().toISOString() }, { onConflict: "key" })
  if (error) {
    console.error("saveCards failed:", error.message)
    return { msg: "Не удалось сохранить." }
  }
  const keep = new Set(paths(cards))
  const gone = paths(old).filter((p) => !keep.has(p))
  if (gone.length) await s.storage.from(BUCKET).remove(gone)
  revalidatePath("/")
  revalidatePath("/b/[slug]", "page")
  return { ok: true, msg: "Сохранено. Сайт обновлён.", cards }
}

// ---------- Фото блока «Служение» ----------
const MIN_RE = /^ministry\/[0-9a-f-]{36}\.(jpg|png|webp)$/

export async function saveMinistryPhotos(input: { path: string; c: number; r: number }[]): Promise<{ ok?: boolean; msg?: string }> {
  if (!(await isAdmin())) return { msg: NO }
  const size = (v: unknown) => Number.isInteger(v) && (v as number) >= 2 && (v as number) <= 6
  if (!Array.isArray(input) || input.length > 10 || !input.every((p) => MIN_RE.test(String(p?.path)) && size(p.c) && size(p.r))) return { msg: "Не больше 10 изображений, размеры от 2 до 6." }
  const paths = input.map((p) => p.path)
  const s = db()
  for (const p of paths) {
    if (!(await s.storage.from(BUCKET).exists(p))) return { msg: "Изображение не загрузилось. Попробуйте ещё раз." }
  }
  const old = await getMinistryPhotos()
  const photos: Photo[] = input.map((p) => ({ path: p.path, c: p.c, r: p.r, url: s.storage.from(BUCKET).getPublicUrl(p.path).data.publicUrl }))
  const { error } = await s.from("site_texts").upsert({ key: "ministry_photos", value: JSON.stringify(photos), updated_at: new Date().toISOString() }, { onConflict: "key" })
  if (error) {
    console.error("saveMinistryPhotos failed:", error.message)
    return { msg: "Не удалось сохранить." }
  }
  const gone = old.filter((o) => !paths.includes(o.path)).map((o) => o.path)
  if (gone.length) await s.storage.from(BUCKET).remove(gone)
  revalidatePath("/")
  return { ok: true, msg: "Сохранено. Сайт обновлён." }
}
