"use server"

import { revalidatePath } from "next/cache"
import { randomUUID } from "crypto"
import { createSession, destroySession, isAdmin, checkCredentials, throttle } from "@/lib/auth"
import { FIELDS } from "@/lib/texts"
import { db } from "@/lib/supabase"
import { ARTS } from "@/components/CardArt"
import { getCards, getMinistryPhotos, validLink, type Card, type Photo } from "@/lib/cards"
import type { Quiz } from "@/lib/quizzes"
import { MAX_SECTIONS, MAX_STORIES, PLACES, POST_THEMES, SEC_THEMES, THEMES, type PostTheme, type Section, type Story } from "@/lib/story-types"
import { getStories } from "@/lib/stories"
import { getBooks } from "@/lib/books"
import { MAX_AUDIO_BYTES, MAX_AUDIO_MB, getGreeting, type Greeting } from "@/lib/greeting"
import { MAX_BOOKS, MAX_BOOK_BYTES, MAX_BOOK_MB, type Book } from "@/lib/book-types"
import { QCOLS, type Question } from "@/lib/questions"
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
  const old = (await getMinistryPhotos()) ?? []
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

// ---------- Викторины ----------
const str = (v: unknown, max: number) => String(v ?? "").replace(/\r\n/g, "\n").trim().slice(0, max)

export async function saveQuizzes(input: Quiz[]): Promise<{ ok?: boolean; msg?: string; quizzes?: Quiz[] }> {
  if (!(await isAdmin())) return { msg: NO }
  if (!Array.isArray(input) || input.length > 20) return { msg: "Не больше 20 викторин." }
  const used = new Set<string>()
  const quizzes: Quiz[] = []
  for (const z of input) {
    const title = str(z?.title, 80)
    if (!title) return { msg: "У каждой викторины должно быть название." }
    if (!Array.isArray(z.questions) || z.questions.length < 1) return { msg: `В викторине «${title}» нет вопросов.` }
    if (z.questions.length > 60) return { msg: `В викторине «${title}» больше 60 вопросов.` }
    const questions: Quiz["questions"] = []
    for (const [n, q] of z.questions.entries()) {
      const text = str(q?.q, 400)
      const o = Array.isArray(q?.o) ? q.o.map((x) => str(x, 200)).filter(Boolean) : []
      if (!text) return { msg: `«${title}», вопрос ${n + 1}: нет текста вопроса.` }
      if (o.length < 2 || o.length > 6) return { msg: `«${title}», вопрос ${n + 1}: нужно от 2 до 6 ответов.` }
      // номер верного пересчитываем с учётом выброшенных пустых вариантов
      const raw = (q.o as string[]).map((x) => str(x, 200))
      const right = raw[q.a] ? raw.slice(0, q.a).filter(Boolean).length : -1
      if (right < 0) return { msg: `«${title}», вопрос ${n + 1}: отметьте верный ответ.` }
      questions.push({ ...(str(q.kind, 40) ? { kind: str(q.kind, 40) } : {}), q: text, o, a: right, ...(str(q.why, 600) ? { why: str(q.why, 600) } : {}), ...(q.fixed ? { fixed: true } : {}) })
    }
    let id = SLUG_RE.test(String(z.id ?? "")) && !used.has(z.id) ? z.id : slugify(title)
    const base = id
    for (let k = 2; used.has(id); k++) id = `${base}-${k}`
    used.add(id)
    quizzes.push({ id, title, ...(str(z.intro, 300) ? { intro: str(z.intro, 300) } : {}), questions })
  }
  const { error } = await db().from("site_texts").upsert({ key: "quizzes", value: JSON.stringify(quizzes), updated_at: new Date().toISOString() }, { onConflict: "key" })
  if (error) {
    console.error("saveQuizzes failed:", error.message)
    return { msg: "Не удалось сохранить." }
  }
  revalidatePath("/api/quiz")
  return { ok: true, msg: "Сохранено. Викторины обновлены.", quizzes }
}

// ---------- Истории на главной ----------
type InStory = Omit<Story, "artImg"> & { artPath?: string }
const storyPaths = (list: Story[]) => list.flatMap((x) => (x.artImg ? [x.artImg.path] : []))

export async function saveStories(input: InStory[]): Promise<{ ok?: boolean; msg?: string; stories?: Story[] }> {
  if (!(await isAdmin())) return { msg: NO }
  if (!Array.isArray(input) || input.length > MAX_STORIES) return { msg: `Не больше ${MAX_STORIES} историй.` }
  const s = db()
  const old = await getStories()
  const stories: Story[] = []
  for (const x of input) {
    const title = str(x?.title, 120)
    const body = str(x?.body, 60000)
    if (!title) return { msg: "У каждой истории должно быть название." }
    if (!body) return { msg: `У истории «${title}» нет текста.` }
    const art = x.art === "hill" || x.art === "custom" || ARTS.some((a) => a.kind === x.art) ? x.art! : "hill"
    const place = PLACES.some(([k]) => k === x.place) ? x.place! : "cards"
    const theme = THEMES.some(([k]) => k === x.theme) ? x.theme! : "peach"
    let artImg: Story["artImg"]
    if (art === "custom") {
      const ap = String(x.artPath ?? "")
      if (!BLK_RE.test(ap)) return { msg: `У истории «${title}» выбрана своя картинка, но она не загружена.` }
      if (!(await s.storage.from(BUCKET).exists(ap))) return { msg: "Изображение не загрузилось. Попробуйте ещё раз." }
      artImg = { path: ap, url: s.storage.from(BUCKET).getPublicUrl(ap).data.publicUrl }
    }
    stories.push({ label: str(x.label, 60), title, preview: str(x.preview, 800), body, art, place, theme, ...(artImg ? { artImg } : {}) })
  }
  const { error } = await s.from("site_texts").upsert({ key: "stories", value: JSON.stringify(stories), updated_at: new Date().toISOString() }, { onConflict: "key" })
  if (error) {
    console.error("saveStories failed:", error.message)
    return { msg: "Не удалось сохранить." }
  }
  // старые картинки, которые больше не нужны, удаляем из Storage
  const keep = new Set(storyPaths(stories))
  const gone = storyPaths(old).filter((p) => !keep.has(p))
  if (gone.length) await s.storage.from(BUCKET).remove(gone)
  revalidatePath("/")
  return { ok: true, msg: "Сохранено. Сайт обновлён.", stories }
}

// ---------- Свои секции (как «Обо мне») ----------
export async function saveSections(input: Section[]): Promise<{ ok?: boolean; msg?: string; sections?: Section[] }> {
  if (!(await isAdmin())) return { msg: NO }
  if (!Array.isArray(input) || input.length > MAX_SECTIONS) return { msg: `Не больше ${MAX_SECTIONS} секций.` }
  const sections: Section[] = []
  for (const x of input) {
    const title = str(x?.title, 120)
    const body = str(x?.body, 60000)
    if (!title) return { msg: "У каждой секции должен быть заголовок." }
    if (!body) return { msg: `У секции «${title}» нет текста.` }
    sections.push({ title, body, place: PLACES.some(([k]) => k === x.place) ? x.place! : "about", theme: SEC_THEMES.some(([k]) => k === x.theme) ? x.theme! : "plain" })
  }
  const { error } = await db().from("site_texts").upsert({ key: "sections", value: JSON.stringify(sections), updated_at: new Date().toISOString() }, { onConflict: "key" })
  if (error) {
    console.error("saveSections failed:", error.message)
    return { msg: "Не удалось сохранить." }
  }
  revalidatePath("/")
  return { ok: true, msg: "Сохранено. Сайт обновлён.", sections }
}

export async function saveBlogTheme(theme: PostTheme): Promise<{ ok?: boolean; msg?: string }> {
  if (!(await isAdmin())) return { msg: NO }
  if (!POST_THEMES.some(([k]) => k === theme)) return { msg: "Неизвестный цвет." }
  const { error } = await db().from("site_texts").upsert({ key: "blog_theme", value: theme, updated_at: new Date().toISOString() }, { onConflict: "key" })
  if (error) {
    console.error("saveBlogTheme failed:", error.message)
    return { msg: "Не удалось сохранить." }
  }
  revalidatePath("/")
  revalidatePath("/blog")
  return { ok: true, msg: "Сохранено." }
}

// ---------- Вопросы посетителей ----------

export async function answerQuestion(input: { id: number; question: string; answer: string; showName: boolean; publish: boolean }): Promise<{ ok?: boolean; msg?: string; q?: Question }> {
  if (!(await isAdmin())) return { msg: NO }
  if (!(Number.isSafeInteger(input?.id) && input.id > 0)) return { msg: "Некорректный вопрос." }
  const question = str(input.question, 1000)
  const answer = str(input.answer, 20000)
  if (!question) return { msg: "Текст вопроса не может быть пустым." }
  if (input.publish && !answer) return { msg: "Чтобы опубликовать, напишите ответ." }
  const s = db()
  const { data: cur, error: e1 } = await s.from("questions").select("answered_at").eq("id", input.id).maybeSingle()
  if (e1 || !cur) return { msg: "Вопрос не найден." }
  const row = {
    question,
    answer: answer || null,
    show_name: !!input.showName,
    is_published: input.publish && !!answer,
    answered_at: answer ? cur.answered_at ?? new Date().toISOString() : null,
  }
  const { data, error } = await s.from("questions").update(row).eq("id", input.id).select(QCOLS).single()
  if (error) {
    console.error("answerQuestion failed:", error.message)
    return { msg: "Не удалось сохранить." }
  }
  revalidatePath("/")
  return { ok: true, msg: row.is_published ? "Опубликовано на сайте." : "Сохранено (на сайте не показывается).", q: data as Question }
}

export async function deleteQuestion(id: number): Promise<{ ok?: boolean; msg?: string }> {
  if (!(await isAdmin())) return { msg: NO }
  if (!(Number.isSafeInteger(id) && id > 0)) return { msg: "Некорректный вопрос." }
  const { error } = await db().from("questions").delete().eq("id", id)
  if (error) return { msg: "Не удалось удалить." }
  revalidatePath("/")
  return { ok: true }
}

// ---------- Книги (PDF / EPUB) ----------
// Книги лежат в отдельном бакете: в общем разрешены только картинки и видео, лимит 20 МБ.
const BOOKS = "books"
let bookBucketOk = false
async function ensureBookBucket(): Promise<boolean> {
  if (bookBucketOk) return true
  const s = db().storage
  const { data } = await s.getBucket(BOOKS)
  if (!data) {
    const opts = { public: true, allowedMimeTypes: ["application/pdf", "application/epub+zip", "image/jpeg", "image/png", "image/webp"] }
    let r = await s.createBucket(BOOKS, { ...opts, fileSizeLimit: MAX_BOOK_BYTES + 1024 * 1024 })
    // если лимит проекта ниже, создаём без собственного лимита: тогда действует общий
    if (r.error) r = await s.createBucket(BOOKS, opts)
    if (r.error) { console.error("createBucket books failed:", r.error.message); return false }
  }
  return (bookBucketOk = true)
}

const BOOK_RE = /^books\/[0-9a-f-]{36}\.(pdf|epub|jpg|png|webp)$/
const BOOK_EXT: Record<string, string> = { pdf: "pdf", epub: "epub" }

/** Подписанные ссылки для файла книги и обложки: файл уходит из браузера прямо в Storage. */
export async function signBookUploads(files: { kind: "file" | "cover"; name: string; type: string; size: number }[]): Promise<{ msg?: string; items?: { path: string; url: string }[] }> {
  if (!(await isAdmin())) return { msg: NO }
  if (!Array.isArray(files) || files.length < 1 || files.length > 3) return { msg: "Некорректный запрос." }
  if (!(await ensureBookBucket())) return { msg: "Не удалось подготовить хранилище для книг." }
  const items: { path: string; url: string }[] = []
  for (const f of files) {
    let ext: string | undefined
    if (f?.kind === "cover") {
      ext = EXT[f.type]
      if (!ext) return { msg: "Обложка: допустимы только jpeg, png и webp." }
      if (!(f.size > 0 && f.size <= MAX_IMG)) return { msg: "Обложка — не больше 5 МБ." }
    } else {
      ext = BOOK_EXT[String(f?.name ?? "").split(".").pop()?.toLowerCase() ?? ""]
      if (!ext) return { msg: "Книга должна быть в формате PDF или EPUB." }
      if (!(f.size > 0 && f.size <= MAX_BOOK_BYTES)) return { msg: `Файл больше ${MAX_BOOK_MB} МБ.` }
    }
    const path = `books/${randomUUID()}.${ext}`
    const { data, error } = await db().storage.from(BOOKS).createSignedUploadUrl(path)
    if (error || !data) return { msg: "Не удалось подготовить загрузку." }
    items.push({ path, url: data.signedUrl })
  }
  return { items }
}

type InBook = { id?: string; title: string; author: string; description: string; files: { path: string; size: number }[]; coverPath?: string }
const bookPaths = (list: Book[]) => list.flatMap((b) => [...b.files.map((f) => f.path), ...(b.cover ? [b.cover.path] : [])])

export async function saveBooks(input: InBook[]): Promise<{ ok?: boolean; msg?: string; books?: Book[] }> {
  if (!(await isAdmin())) return { msg: NO }
  if (!Array.isArray(input) || input.length > MAX_BOOKS) return { msg: `Не больше ${MAX_BOOKS} книг.` }
  const s = db()
  const old = await getBooks()
  const books: Book[] = []
  for (const x of input) {
    const title = str(x?.title, 160)
    if (!title) return { msg: "У каждой книги должно быть название." }
    const files: Book["files"] = []
    for (const f of Array.isArray(x.files) ? x.files : []) {
      const fp = String(f?.path ?? "")
      const m = /^books\/[0-9a-f-]{36}\.(pdf|epub)$/.exec(fp)
      if (!m) return { msg: `У книги «${title}» некорректный файл.` }
      const format = m[1] as "pdf" | "epub"
      if (files.some((z) => z.format === format)) return { msg: `У книги «${title}» два файла ${format.toUpperCase()}: нужен один.` }
      if (!(await s.storage.from(BOOKS).exists(fp))) return { msg: `Файл книги «${title}» не загрузился. Попробуйте ещё раз.` }
      files.push({ path: fp, url: s.storage.from(BOOKS).getPublicUrl(fp).data.publicUrl, size: Math.max(0, Math.min(Number(f.size) || 0, MAX_BOOK_BYTES)), format })
    }
    if (!files.length) return { msg: `У книги «${title}» не выбран файл.` }
    files.sort((a, b) => (a.format === "pdf" ? -1 : 1) - (b.format === "pdf" ? -1 : 1))
    const cp = x.coverPath ? String(x.coverPath) : ""
    if (cp) {
      if (!BOOK_RE.test(cp) || /\.(pdf|epub)$/.test(cp)) return { msg: "Некорректная обложка." }
      if (!(await s.storage.from(BOOKS).exists(cp))) return { msg: "Обложка не загрузилась. Попробуйте ещё раз." }
    }
    const id = /^[0-9a-f-]{36}$/.test(String(x.id ?? "")) ? String(x.id) : randomUUID()
    books.push({
      id, title, author: str(x.author, 120), description: str(x.description, 8000), files,
      ...(cp ? { cover: { path: cp, url: s.storage.from(BOOKS).getPublicUrl(cp).data.publicUrl } } : {}),
    })
  }
  const { error } = await s.from("site_texts").upsert({ key: "books", value: JSON.stringify(books), updated_at: new Date().toISOString() }, { onConflict: "key" })
  if (error) {
    console.error("saveBooks failed:", error.message)
    return { msg: "Не удалось сохранить." }
  }
  const keep = new Set(bookPaths(books))
  const gone = bookPaths(old).filter((p) => !keep.has(p))
  if (gone.length) await s.storage.from(BOOKS).remove(gone)
  revalidatePath("/books")
  return { ok: true, msg: "Сохранено. Страница «Книги» обновлена.", books }
}

// ---------- Голосовое приветствие (mp3 / ogg / m4a / wav) ----------
const AUDIO = "audio"
let audioBucketOk = false
async function ensureAudioBucket(): Promise<boolean> {
  if (audioBucketOk) return true
  const s = db().storage
  const { data } = await s.getBucket(AUDIO)
  if (!data) {
    let r = await s.createBucket(AUDIO, { public: true, fileSizeLimit: MAX_AUDIO_BYTES + 1024 * 1024 })
    if (r.error) r = await s.createBucket(AUDIO, { public: true })
    if (r.error) { console.error("createBucket audio failed:", r.error.message); return false }
  }
  return (audioBucketOk = true)
}
const AUDIO_RE = /^audio\/[0-9a-f-]{36}\.(mp3|ogg|oga|m4a|aac|wav|webm|opus)$/

export async function signGreetingUpload(name: string, size: number): Promise<{ msg?: string; path?: string; url?: string }> {
  if (!(await isAdmin())) return { msg: NO }
  const ext = String(name ?? "").split(".").pop()?.toLowerCase() ?? ""
  if (!/^(mp3|ogg|oga|m4a|aac|wav|webm|opus)$/.test(ext)) return { msg: "Нужен аудиофайл: mp3, ogg, m4a или wav." }
  if (!(size > 0 && size <= MAX_AUDIO_BYTES)) return { msg: `Файл больше ${MAX_AUDIO_MB} МБ.` }
  if (!(await ensureAudioBucket())) return { msg: "Не удалось подготовить хранилище для аудио." }
  const path = `audio/${randomUUID()}.${ext}`
  const { data, error } = await db().storage.from(AUDIO).createSignedUploadUrl(path)
  if (error || !data) return { msg: "Не удалось подготовить загрузку." }
  return { path, url: data.signedUrl }
}

export async function saveGreeting(input: { path?: string; size?: number; title: string; caption: string; peaks: number[] } | null): Promise<{ ok?: boolean; msg?: string; greeting?: Greeting | null }> {
  if (!(await isAdmin())) return { msg: NO }
  const s = db()
  const old = await getGreeting()
  let g: Greeting | null = null
  if (input) {
    const path = String(input.path ?? "")
    if (!AUDIO_RE.test(path)) return { msg: "Сначала выберите аудиофайл." }
    if (!(await s.storage.from(AUDIO).exists(path))) return { msg: "Файл не загрузился. Попробуйте ещё раз." }
    const peaks = (Array.isArray(input.peaks) ? input.peaks : []).slice(0, 120).map((n) => Math.max(0, Math.min(1, Math.round(Number(n) * 100) / 100 || 0)))
    g = { path, url: s.storage.from(AUDIO).getPublicUrl(path).data.publicUrl, size: Math.max(0, Math.min(Number(input.size) || 0, MAX_AUDIO_BYTES)), title: str(input.title, 120), caption: str(input.caption, 200), peaks }
  }
  const { error } = g
    ? await s.from("site_texts").upsert({ key: "greeting", value: JSON.stringify(g), updated_at: new Date().toISOString() }, { onConflict: "key" })
    : await s.from("site_texts").delete().eq("key", "greeting")
  if (error) {
    console.error("saveGreeting failed:", error.message)
    return { msg: "Не удалось сохранить." }
  }
  if (old?.path && old.path !== g?.path) await s.storage.from(AUDIO).remove([old.path])
  revalidatePath("/")
  return { ok: true, msg: g ? "Сохранено. Приветствие появилось на главной." : "Приветствие убрано с сайта.", greeting: g }
}
