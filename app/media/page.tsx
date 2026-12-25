import TikTokFeed from "@/components/TikTokFeed"
import { recentTikTokVideos } from "@/lib/media-item"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { mediaRows, mediaPageNumber } from "@/lib/media-catalog"
import { LIBRARY_PATH, MEDIA_BUCKET, mediaExtension } from "@/lib/media-upload"
import MentorNote from "@/components/MentorNote"
import { randomUUID } from "crypto"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { isAdmin } from "@/lib/auth"
import { db } from "@/lib/supabase"
import { sermonDetails, sermonNotes, extendedSermonDetails } from "@/lib/media-metadata"
import { matchesMediaQuery } from "@/lib/media-search"
import AdminMediaList from "@/components/AdminMediaList"
import MediaShare from "@/components/MediaShare"
import { MediaForm, type MediaInput } from "@/components/MediaForm"

export const dynamic = "force-dynamic"
export const metadata = { title: "Медиатека", description: "Христианские фотографии, видео и аудиозаписи", alternates: { canonical: "/media" } }
const PREFIX = "media_item_"
const labels = { photo: "Фотографии", video: "Видео", audio: "Аудио" }
type Item = MediaInput & { id: string; url: string; hidden: boolean; created: string }
const panel = { background: "#fffaf2", border: "1px solid #e8dccb", borderRadius: 22, padding: 18 }
const inputStyle = { width: "100%", padding: 10, border: "1px solid #d9cdbd", borderRadius: 10, background: "#fffdf9", color: "#2e2925" }
const idRe = /^[0-9a-f-]{36}$/
const clean = (x: unknown, n: number) => String(x ?? "").trim().slice(0, n)

function videoLink(value: string): string | null {
  try {
    const u = new URL(value)
    if (u.protocol !== "https:" || u.username || u.password || u.port) return null
    const host = u.hostname.toLowerCase()
    if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"].includes(host)) {
      const id = host === "youtu.be" ? u.pathname.split("/")[1] : u.pathname === "/watch" ? u.searchParams.get("v") : /^\/(shorts|live|embed)\//.test(u.pathname) ? u.pathname.split("/")[2] : null
      return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? "https://www.youtube.com/watch?v=" + id : null
    }
    if (["tiktok.com", "www.tiktok.com"].includes(host) && /^\/@[^/]+\/video\/\d+\/?$/.test(u.pathname)) return "https://www.tiktok.com" + u.pathname
    if (["vm.tiktok.com", "vt.tiktok.com"].includes(host) && /^\/[A-Za-z0-9]+\/?$/.test(u.pathname)) return "https://" + host + u.pathname
    return null
  } catch { return null }
}

async function getItems(): Promise<{ items: Item[]; failed: boolean }> {
  try {
    const data = await mediaRows()
    const items: Item[] = []
    for (const row of data ?? []) {
      if (!String(row.key).startsWith(PREFIX)) continue
      try {
        const v = JSON.parse(String(row.value)) as Item
        if (idRe.test(v.id) && row.key === PREFIX + v.id && Object.hasOwn(labels, v.kind) && typeof v.url === "string" && typeof v.title === "string") items.push(v)
      } catch { /* ignore malformed record */ }
    }
    return { items: items.sort((a,b) => String(b.created).localeCompare(String(a.created))), failed: false }
  } catch { return { items: [], failed: true } }
}

async function save(input: MediaInput): Promise<{ ok?: boolean; msg: string }> {
  "use server"
  if (!(await isAdmin())) return { msg: "Войдите в админку заново." }
  const kind = input.kind, title = clean(input.title, 120)
  if (!title || !Object.hasOwn(labels, kind)) return { msg: "Укажите название и тип материала." }
  try {
    const client = db()
    let url = "", path = ""
    if (kind === "video" && !input.path) {
      url = videoLink(input.link) ?? ""
      if (!url) return { msg: "Нужна ссылка на конкретное видео YouTube или TikTok." }
    } else {
      path = clean(input.path, 160)
      const photo = kind === "photo"
      const library = LIBRARY_PATH.test(path) && !!mediaExtension(kind, path)
      if (!library && !(photo ? /^manual\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path) : kind === "audio" && /^audio\/[0-9a-f-]{36}\.(mp3|ogg|oga|m4a|aac|wav|webm|opus)$/.test(path))) return { msg: "Некорректный файл." }
      const bucket = client.storage.from(library ? MEDIA_BUCKET : photo ? "telegram-media" : "audio")
      const { data: exists, error } = await bucket.exists(path)
      if (error || !exists) return { msg: "Файл не найден в хранилище." }
      url = bucket.getPublicUrl(path).data.publicUrl
    }
    const id = randomUUID()
    const sermon = kind !== "photo" && input.sermon ? extendedSermonDetails(sermonDetails(input.sermon.scripture, input.sermon.speaker, input.sermon.minutes), input.sermon.series, input.sermon.part, input.sermon.eventDate, input.sermon.eventPlace, input.sermon.eventType) : undefined
    const record: Item = { id, kind, title, path, url, link: kind === "video" ? url : "", category: clean(input.category, 60) || (input.sermon && kind !== "photo" ? "Проповеди" : ""), description: clean(input.description, 1000), ...(sermon ? { sermon, notes: sermonNotes(input.notes) } : {}), hidden: input.hidden === true, featured: kind === "audio" && input.featured === true, created: new Date().toISOString() }
    const { error } = await client.from("site_texts").insert({ key: PREFIX + id, value: JSON.stringify(record), updated_at: record.created })
    if (error) return { msg: "Не удалось сохранить материал." }
    revalidatePath("/")
    revalidatePath("/sitemap.xml")
    revalidatePath("/media")
    revalidatePath("/ministry")
    return { ok: true, msg: record.hidden ? "Черновик сохранён." : "Материал опубликован." }
  } catch { return { msg: "Не удалось сохранить материал." } }
}

async function edit(form: FormData) {
  "use server"
  if (!(await isAdmin())) redirect("/admin")
  const id = clean(form.get("id"), 36)
  if (!idRe.test(id)) return
  const client = db()
  const { data, error } = await client.from("site_texts").select("value").eq("key", PREFIX + id).maybeSingle()
  if (error || !data?.value) throw new Error("Материал не найден")
  const item = JSON.parse(String(data.value)) as Item
  const title = clean(form.get("title"), 120)
  if (!title) return
  item.title = title
  item.category = clean(form.get("category"), 60)
  item.description = clean(form.get("description"), 1000)
  item.hidden = form.get("hidden") === "on"
  item.featured = item.kind === "audio" && form.get("featured") === "on"
  if (item.kind !== "photo" && form.get("sermon") === "on") {
    item.notes = sermonNotes(form.get("notes"))
    item.sermon = extendedSermonDetails(sermonDetails(form.get("scripture"), form.get("speaker"), form.get("minutes")), form.get("series"), form.get("part"), form.get("eventDate"), form.get("eventPlace"), form.get("eventType"))
    if (!item.category) item.category = "Проповеди"
  } else { delete item.sermon; delete item.notes }
  const result = await client.from("site_texts").update({ value: JSON.stringify(item), updated_at: new Date().toISOString() }).eq("key", PREFIX + id)
  if (result.error) throw new Error("Не удалось сохранить изменения")
  revalidatePath("/")
  revalidatePath("/sitemap.xml")
  revalidatePath("/media")
  revalidatePath("/ministry")
  revalidatePath("/media/item/" + id)
  redirect("/media?manage=1&saved=1#materials-admin")
}

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ manage?: string; type?: string; q?: string; category?: string; mode?: string; status?: string; saved?: string; page?: string; source?: string }> }) {
  const p = await searchParams
  const manage = p.manage === "1"
  if (manage && !(await isAdmin())) redirect("/admin")
  if (!manage && p.source === "tiktok") return <>
    <Sprite/><Header base="/"/>
    <main>
      <div className="container" style={{paddingTop:20}}><a className="textlink" href="/#blog">← Публикации</a> · <a className="textlink" href="/media?type=video">Видеотека</a></div>
      <TikTokFeed videos={await recentTikTokVideos()}/>
    </main>
    <Footer base="/"/><MainScript/>
  </>
  const { items, failed } = await getItems()
  const publicItems = items.filter(i => !i.hidden)
  const requestedType = clean(p.type, 20)
  const type = Object.hasOwn(labels, requestedType) ? requestedType : "", q = clean(p.q, 120), category = clean(p.category, 60)
  const categories = [...new Set(publicItems.filter(i => !type || i.kind === type).map(i => i.category).filter(Boolean))].sort((a,b) => a.localeCompare(b,"ru"))
  const collections = [{kind:"",title:"Все материалы",description:"Вся коллекция"},{kind:"photo",title:"Фототека",description:"Иллюстрации и фотографии"},{kind:"video",title:"Видеотека",description:"Проповеди и видеосвидетельства"},{kind:"audio",title:"Аудиотека",description:"Молитвы, проповеди и записи"}]
  const currentCollection = collections.find(c => c.kind === type) ?? collections[0]
  const matches = publicItems.filter(i => (!type || type === i.kind) && (!category || category === i.category) && matchesMediaQuery(i, q))
  const pageSize = 24
  const pages = Math.max(1, Math.ceil(matches.length / pageSize))
  const page = Math.min(mediaPageNumber(p.page), pages)
  const visible = matches.slice((page - 1) * pageSize, page * pageSize)
  const pageLink = (n: number) => {
    const params = new URLSearchParams()
    if (type) params.set("type", type)
    if (q) params.set("q", q)
    if (category) params.set("category", category)
    if (n > 1) params.set("page", String(n))
    return "/media" + (params.size ? "?" + params.toString() : "")
  }
  return <main style={{ maxWidth: 1050, margin: "0 auto", padding: "32px 18px 70px", color: "#29241f" }}>
    <nav className="chips" aria-label="Навигация"><a className="chip chip--sky" href={manage ? "/admin" : "/"}>{manage ? "← Админка" : "← Главная"}</a>{manage ? <a className="chip" href="/media">Открыть медиатеку</a> : <a className="chip" href="/ministry">Моё служение</a>}</nav>
    <header style={{ ...panel, margin: "24px 0", background: "linear-gradient(135deg,#fff5e3,#e7eddf)", padding: "32px 24px" }}><h1 style={{ fontSize: "clamp(2rem,6vw,3.8rem)", margin: "0 0 12px" }}>{manage ? "Управление медиатекой" : "Христианская медиатека"}</h1><p style={{ maxWidth: 680, lineHeight: 1.6 }}>{manage ? "Загружайте фотографии и записи, добавляйте видео по ссылке. Скрытые материалы не отображаются в каталоге; загруженные файлы в публичном хранилище остаются доступны по прямой ссылке." : "Фотографии, проповеди, молитвы, свидетельства и видео о жизни с Богом. Смотрите, слушайте и вдохновляйтесь Словом Божьим."}</p></header>
    {!manage && <><MentorNote pose="inspiration">Смотри и слушай материалы служения.</MentorNote><a className="chip" href="/worship">♫ Христианские мелодии</a></>}
    {failed && <p role="alert">Медиатека временно недоступна. Попробуйте позже.</p>}
    {manage ? <>
      <nav className="chips" aria-label="Добавление материалов" style={{ marginBottom: 16 }}>
        <a className="chip chip--sky" href="/media?manage=1">Обычный материал</a>
        <a className="chip chip--sage" href="/media?manage=1&mode=sermon">Добавить проповедь</a>
        <a className="chip" href="/media?manage=1&status=draft#materials-admin">Черновики ({items.filter(i => i.hidden).length})</a>
      </nav>
      {p.saved === "1" && <p role="status">Изменения сохранены.</p>}
      <MediaForm key={p.mode === "sermon" ? "sermon" : "general"} save={save} sermonMode={p.mode === "sermon"} />
      <AdminMediaList items={items} edit={edit} status={clean(p.status, 20)} query={q} />
    </> : <>
      <nav aria-label="Разделы медиатеки" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,210px),1fr))",gap:12,marginBottom:24}}>{collections.map(c=>{const count=publicItems.filter(i=>!c.kind||c.kind===i.kind).length;return <a key={c.kind||"all"} href={c.kind?"/media?type="+c.kind:"/media"} aria-current={type===c.kind?"page":undefined} style={{display:"block",border:type===c.kind?"2px solid #5f8066":"1px solid #e8dccb",borderRadius:18,padding:16,background:type===c.kind?"#e2ecdf":"#fffaf2",color:"#332b27",textDecoration:"none"}}><strong style={{display:"block",fontSize:19}}>{c.title}</strong><span style={{display:"block",fontSize:14,margin:"4px 0"}}>{c.description}</span><small>{count} {count%100>=11&&count%100<=14?"материалов":count%10===1?"материал":count%10>=2&&count%10<=4?"материала":"материалов"}</small></a>})}</nav>
      <h2 style={{fontSize:"clamp(22px,4vw,30px)",margin:"0 0 16px"}}>{currentCollection.title}</h2>
      <a className="chip chip--sage" href="/media?category=Проповеди">Проповеди</a> <a className="chip chip--sky" href="/media?source=tiktok&type=video#tiktok">Видео TikTok</a>
      <form method="get" style={{ ...panel, display: "grid", gap: 10, marginBottom: 24 }}><input type="hidden" name="type" value={type} /><label>Поиск<input style={inputStyle} name="q" defaultValue={q} placeholder="Например: молитва" /></label><label>Категория<select style={inputStyle} name="category" defaultValue={category}><option value="">Все категории</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}><button className="chip chip--sky" type="submit">Найти материалы</button>{(q || category) && <a className="chip" href={type ? "/media?type=" + type : "/media"}>Сбросить фильтры</a>}</div></form>
      <p role="status" style={{ color: "#78654c" }}>Найдено материалов · {matches.length}</p>
      {!visible.length && !failed && <div style={panel}><h2>{publicItems.some(i=>!type||i.kind===type) ? "Ничего не найдено" : "Скоро здесь появятся материалы"}</h2><p>{publicItems.some(i=>!type||i.kind===type) ? "Попробуйте другую тему или сбросьте фильтры поиска." : "А пока можно послушать аудиобиблию и посмотреть материалы служения."}</p><a className="chip chip--sage" href="/audio-bible">Аудиобиблия</a><a className="chip chip--sky" href="/media?source=tiktok&type=video#tiktok">Видео TikTok</a></div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,290px),1fr))", gap: 16 }}>{visible.map(i => <article key={i.id} id={"media-" + i.id} style={{ ...panel, overflow: "hidden", scrollMarginTop: 100 }}>
        {i.kind === "photo" && <a data-cursor="zoom" href={i.url} target="_blank" rel="noreferrer"><img src={i.url} alt={i.title} loading="lazy" style={{ width: "100%", aspectRatio: "4/3", objectFit: "contain", background:"#f4ede3", borderRadius: 14 }} /></a>}
        {i.kind === "audio" && <><audio src={i.url} controls preload="none" style={{ width: "100%" }} /><a href={i.url} target="_blank" rel="noreferrer" style={{display:"inline-block",marginTop:8,color:"#855139"}}>Открыть аудиозапись ↗</a></>}
        {i.kind === "video" && i.path && <video data-cursor="play" src={i.url} controls preload="none" playsInline style={{ width: "100%", borderRadius: 14 }} />}
        {i.kind === "video" && !i.path && (i.url.startsWith("https://www.youtube.com/watch?v=") ? <iframe title={i.title} src={"https://www.youtube-nocookie.com/embed/" + i.url.split("v=")[1]} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" style={{ width: "100%", aspectRatio: "16/9", border: 0, borderRadius: 14 }} /> : <a data-cursor="play" className="chip chip--plum" href={i.url} target="_blank" rel="noreferrer">Смотреть в TikTok ↗</a>)}
        {i.kind === "video" && !i.path && i.url.startsWith("https://www.youtube.com/watch?v=") && <a href={i.url} target="_blank" rel="noreferrer" style={{display:"inline-block",marginTop:8,color:"#855139"}}>Открыть на YouTube ↗</a>}
        <p style={{ color: "#78654c", fontSize: 13 }}>{labels[i.kind]}{i.category ? " · " + i.category : ""}</p><h2 style={{ fontSize: "1.25rem", margin: "4px 0" }}>{i.title}</h2>{i.sermon && <p style={{ fontSize: 14 }}>{[i.sermon.scripture, i.sermon.speaker, i.sermon.minutes ? i.sermon.minutes + " мин" : ""].filter(Boolean).join(" · ")}</p>}
        {i.description && <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{i.description}</p>}
        <a className="textlink" href={"/media/item/" + i.id}>Открыть материал →</a>
        {(i.kind !== "video" || i.path) && <a className="textlink" href={i.url} download target="_blank" rel="noopener noreferrer">Открыть файл для скачивания →</a>}
        <MediaShare id={i.id} title={i.title} />
      </article>)}</div>
      {pages > 1 && <nav aria-label="Страницы медиатеки" className="chips" style={{ marginTop: 20 }}>
        {page > 1 && <a className="chip" href={pageLink(page - 1)}>← Назад</a>}
        <span>Страница {page} из {pages}</span>
        {page < pages && <a className="chip" href={pageLink(page + 1)}>Далее →</a>}
      </nav>}
    </>}
  </main>
}
