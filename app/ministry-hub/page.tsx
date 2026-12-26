import type { Metadata } from "next"
import MinistryTimeline from "@/components/MinistryTimeline"
import MaterialSpotlight, { type SpotlightItem } from "@/components/MaterialSpotlight"
import MeetingCalendar from "@/components/MeetingCalendar"
import { CalendarButton, MinistryEventMap, type MinistryEvent } from "@/components/MinistryEventsTools"
import { parseCoordinates, validCoordinates } from "@/lib/event-calendar.mjs"
import { ministryPhases } from "@/lib/ministry-phases"
import { randomUUID } from "crypto"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { MaterialActions, SavedMaterials } from "@/components/MinistryTools"
import PersonalAlbumPreview from "@/components/PersonalPhotoAlbums"
import MinistryGallery from "@/components/MinistryGallery"
import MinistryLibrary, { type LibraryItem } from "@/components/MinistryLibrary"
import { getMinistryPhotos } from "@/lib/cards"
import { getBooks } from "@/lib/books"
import { loadPosts, plain } from "@/lib/posts"
import { mediaRows } from "@/lib/media-catalog"
import { MEDIA_PREFIX, validMediaId } from "@/lib/media-item"
import { isAdmin } from "@/lib/auth"
import { db } from "@/lib/supabase"

export const dynamic = "force-dynamic"
export const metadata: Metadata = { title: "Портфолио служения", description: "Проповеди, история, фотографии, встречи и книги Даниила.", alternates: { canonical: "/ministry-hub" } }
type Lang = "ru" | "uk" | "it" | "en"
type Event = MinistryEvent
const KEY = "ministry_events_v1"
const copy = {
  ru: { title: "Портфолио служения", lead: "Проповеди, история моего пути, встречи и материалы служения.", sermons: "Проповеди", timeline: "Моя хронология", gallery: "Галерея служения", events: "Ближайшие встречи", diary: "Дневник служения", books: "Мои книги", saved: "Избранное", all: "Все материалы", empty: "Пока нет опубликованных материалов.", original: "Материалы открываются на русском языке.", phases: ministryPhases.ru, story: "Читать историю", open: "Открыть", home: "Главная", ministry: "О служении" },
  uk: { title: "Портфоліо служіння", lead: "Проповіді, історія мого шляху, зустрічі та матеріали служіння.", sermons: "Проповіді", timeline: "Моя хронологія", gallery: "Галерея служіння", events: "Найближчі зустрічі", diary: "Щоденник служіння", books: "Мої книги", saved: "Обране", all: "Усі матеріали", empty: "Поки немає опублікованих матеріалів.", original: "Матеріали відкриваються російською мовою.", phases: ministryPhases.uk, story: "Читати історію", open: "Відкрити", home: "Головна", ministry: "Про служіння" },
  it: { title: "Il mio ministero", lead: "Predicazioni, storia del mio cammino, incontri e materiali.", sermons: "Predicazioni", timeline: "Il mio percorso", gallery: "Galleria", events: "Prossimi incontri", diary: "Diario del ministero", books: "I miei libri", saved: "Preferiti", all: "Tutti i materiali", empty: "Nessun materiale pubblicato per ora.", original: "I materiali si aprono in russo.", phases: ministryPhases.it, story: "Leggi la storia", open: "Apri", home: "Home", ministry: "Il ministero" },
  en: { title: "Ministry portfolio", lead: "Sermons, my story, meetings and ministry resources.", sermons: "Sermons", timeline: "My timeline", gallery: "Ministry gallery", events: "Upcoming meetings", diary: "Ministry journal", books: "My books", saved: "Saved", all: "All materials", empty: "No published materials yet.", original: "Materials open in Russian.", phases: ministryPhases.en, story: "Read my story", open: "Open", home: "Home", ministry: "About the ministry" },
}
function validDate(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  const d = new Date(s + "T12:00:00Z")
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s
}
function safeUrl(s: string) {
  try { const u = new URL(s); return u.protocol === "https:" && !u.username && !u.password ? u.href : "" } catch { return "" }
}
async function readEvents(strict = false): Promise<Event[]> {
  try {
    const { data, error } = await db().from("site_texts").select("value").eq("key", KEY).maybeSingle()
    if (error) throw error
    if (!data?.value) return []
    const parsed: unknown = JSON.parse(String(data.value))
    if (!Array.isArray(parsed)) throw new Error("Invalid event data")
    return parsed.filter((e): e is Event => e && typeof e.id === "string" && typeof e.title === "string" && typeof e.date === "string" && validDate(e.date) && typeof e.time === "string" && typeof e.place === "string" && typeof e.description === "string" && typeof e.url === "string" && typeof e.archived === "boolean")
  } catch (e) { if (strict) throw e; return [] }
}
async function storeEvents(events: Event[]) {
  const { error } = await db().from("site_texts").upsert({ key: KEY, value: JSON.stringify(events), updated_at: new Date().toISOString() }, { onConflict: "key" })
  if (error) throw error
  revalidatePath("/ministry-hub")
}
async function addEvent(form: FormData) {
  "use server"
  if (!(await isAdmin())) redirect("/admin")
  const field = (name: string, max: number) => String(form.get(name) || "").trim().slice(0, max)
  const title = field("title", 100), date = field("date", 10), time = field("time", 5), place = field("place", 120), description = field("description", 600), rawUrl = field("url", 500), url = safeUrl(rawUrl)
  const rawLat = field("lat", 24), rawLon = field("lon", 24), coordinates = parseCoordinates(rawLat, rawLon)
  if ((rawLat || rawLon) && !coordinates) redirect("/ministry-hub?notice=invalid#events")
  if (!title || !validDate(date) || (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) || (rawUrl && !url)) redirect("/ministry-hub?notice=invalid#events")
  try {
    const events = await readEvents(true)
    if (events.length >= 100) throw new Error("Limit")
    await storeEvents([{ id: randomUUID(), title, date, time, place, description, url, archived: false, ...(coordinates || {}) }, ...events])
  } catch { redirect("/ministry-hub?notice=error#events") }
  redirect("/ministry-hub?notice=saved#events")
}
async function toggleEvent(form: FormData) {
  "use server"
  if (!(await isAdmin())) redirect("/admin")
  const id = String(form.get("id") || "")
  try {
    const events = await readEvents(true)
    if (!events.some(e => e.id === id)) throw new Error("Missing event")
    await storeEvents(events.map(e => e.id === id ? { ...e, archived: !e.archived } : e))
  } catch { redirect("/ministry-hub?notice=error#events") }
  redirect("/ministry-hub?notice=saved#events")
}
async function getSermons() {
  try {
    const rows = await mediaRows()
    return rows.flatMap(row => {
      try {
        const x = JSON.parse(row.value)
        if (!validMediaId(x.id) || row.key !== MEDIA_PREFIX + x.id || x.hidden || !["audio", "video"].includes(x.kind) || (!x.sermon && x.category !== "Проповеди") || typeof x.title !== "string") return []
        return [{ id: x.id as string, title: x.title as string, scripture: typeof x.sermon?.scripture === "string" ? x.sermon.scripture as string : "", created: typeof x.created === "string" ? x.created : "" }]
      } catch { return [] }
    }).sort((a, b) => b.created.localeCompare(a.created)).slice(0, 30)
  } catch { return [] }
}
const css = '.ministry-hub{padding:24px 0 64px}.ministry-hub .hub-hero{padding:clamp(22px,5vw,48px);border-radius:24px;background:linear-gradient(135deg,#dcecf9,#e9dff5 55%,#dcefe1);color:#26384b}.ministry-hub .hub-hero h1{font-size:clamp(2rem,5vw,3.8rem);line-height:1.1;margin:8px 0}.ministry-hub .hub-section{margin-top:32px;scroll-margin-top:100px}.ministry-hub .hub-section h2{margin-bottom:12px}.hub-list{list-style:none;padding:0;display:grid;gap:12px}.hub-list>li,.hub-card{padding:16px;border:1px solid var(--line);border-radius:18px;background:var(--card)}.hub-list h3,.hub-card h3{margin:0 0 6px}.hub-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:12px}.hub-gallery button{padding:0;border:0;border-radius:16px;overflow:hidden;cursor:pointer;background:var(--card)}.hub-gallery img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block}.hub-form{display:grid;gap:12px;max-width:620px}.hub-form label{display:grid;gap:5px}.hub-form input,.hub-form textarea{font:inherit;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink)}.hub-form button{justify-self:start}html[data-ci-theme=night] .ministry-hub .hub-hero{background:linear-gradient(135deg,#243b50,#40324f,#263e30);color:#f4e9dc}';
function dateText(date: string, lang: Lang) { return new Date(date + "T12:00:00Z").toLocaleDateString({ru:"ru-RU",uk:"uk-UA",it:"it-IT",en:"en-GB"}[lang], { day:"numeric",month:"long",year:"numeric",timeZone:"Europe/Rome" }) }
export default async function MinistryHub({ searchParams }: { searchParams: Promise<{lang?: string; notice?: string}> }) {
  const query = await searchParams
  const lang: Lang = query.lang === "uk" || query.lang === "it" || query.lang === "en" ? query.lang : "ru"
  const t = copy[lang]
  const [sermons, photos, books, posts, events, admin] = await Promise.all([getSermons(), getMinistryPhotos(), getBooks().catch(() => []), loadPosts().catch(() => []), readEvents(), isAdmin()])
  const notes = posts.filter(p => p.source === "manual" && (p.title || plain(p.html))).slice(0, 8)
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone:"Europe/Rome" }).format(new Date())
  const upcoming = events.filter(e => !e.archived && e.date >= today).sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time))
  const libraryItems: LibraryItem[] = [
    ...sermons.map(s => ({ key: "sermon-" + s.id, kind: "sermon" as const, title: s.title, description: s.scripture, href: "/media/item/" + s.id })),
    ...books.filter(b => /^[A-Za-z0-9_-]{1,120}$/.test(b.id)).map(b => ({ key: "book-" + b.id, kind: "book" as const, title: b.title, description: (b.description || "").slice(0, 220), href: "/books/" + b.id })),
    ...posts.filter(p => p.source === "manual" && !p.hidden && Number.isSafeInteger(p.id)).map(p => ({ key: "post-" + p.id, kind: "post" as const, title: p.title || plain(p.html).slice(0, 80), description: plain(p.html).slice(0, 220), href: "/blog/" + p.id }))
  ]
  const spotlightGroups: SpotlightItem[][] = [
    notes.filter(p => !p.hidden && Number.isSafeInteger(p.id)).slice(0, 3).map(p => ({
      key: "post-" + p.id, kind: "post", title: p.title || plain(p.html).slice(0, 80),
      description: plain(p.html).slice(0, 200), href: "/blog/" + p.id
    })),
    books.filter(b => /^[A-Za-z0-9_-]{1,120}$/.test(b.id)).slice(0, 3).map(b => ({
      key: "book-" + b.id, kind: "book", title: b.title,
      description: (b.description || "").slice(0, 200), href: "/books/" + b.id,
      cover: b.cover?.url && /^(https:\/\/[^\s]+|\/(?!\/)[^\s]+)$/.test(b.cover.url) ? b.cover.url : undefined
    })),
    sermons.filter(s => /^[A-Za-z0-9_-]{1,120}$/.test(s.id)).slice(0, 3).map(s => ({
      key: "sermon-" + s.id, kind: "sermon", title: s.title,
      description: s.scripture, href: "/media/item/" + s.id
    }))
  ]
  const spotlight = [0, 1, 2].flatMap(i => spotlightGroups.flatMap(group => group[i] ? [group[i]] : []))
  const nav = [["spotlight", {ru:"Витрина",uk:"Вітрина",it:"Vetrina",en:"Spotlight"}[lang]],["library", {ru:"Библиотека",uk:"Бібліотека",it:"Biblioteca",en:"Library"}[lang]],["sermons",t.sermons],["timeline",t.timeline],["gallery",t.gallery],["events",t.events],["diary",t.diary],["books",t.books],["saved",t.saved]]
  return <><Sprite/><Header base="/"/><style>{css + ".daniil-hero{float:right;width:clamp(88px,22vw,180px);height:auto;margin:0 0 8px 12px}.daniil-small{float:right;width:68px;height:auto;margin-left:10px}.hub-hero,.hub-section{display:flow-root}"}</style><main className="ministry-hub" lang={lang}><div className="container">
    <nav className="chips" aria-label={t.home}><a className="chip chip--sky" href="/">← {t.home}</a><a className="chip chip--sage" href="/ministry">{t.ministry}</a></nav>
    <section className="hub-hero"><img className="daniil-hero" src="/img/daniil-2.webp" alt="" width="180" height="180"/><p className="label">Христос в тебе</p><h1>{t.title}</h1><p>{t.lead}</p>
      <nav className="chips" aria-label="Language">{(["ru","uk","it","en"] as const).map((l,i) => <a key={l} className="chip" aria-current={lang===l ? "page" : undefined} href={"/ministry-hub?lang="+l}>{["Русский","Українська","Italiano","English"][i]}</a>)}</nav>
    </section>
    <nav className="chips" aria-label={t.title} style={{marginTop:16}}>{nav.map(([id,label],i) => <a key={id} className={"chip chip--"+["sky","sage","plum"][i%3]} href={"#"+id}>{label}</a>)}</nav>
    {lang !== "ru" && <p>{t.original}</p>}
    <div id="spotlight" style={{scrollMarginTop:100}}><MaterialSpotlight items={spotlight} lang={lang}/></div>
    <MinistryLibrary items={libraryItems} lang={lang}/>
    <section id="sermons" className="hub-section"><img className="daniil-small" src="/img/daniil-0.webp" alt="" width="76" height="76"/><h2>{t.sermons}</h2>
      {sermons.length ? <ul className="hub-list">{sermons.map(s => <li key={s.id}><h3><a href={"/media/item/"+s.id}>{s.title}</a></h3>{s.scripture && <p>{s.scripture}</p>}<MaterialActions href={"/media/item/"+s.id} title={s.title} lang={lang}/></li>)}</ul> : <p>{t.empty}</p>}
      <p><a className="textlink" href="/media?category=Проповеди">{t.all} →</a></p>
    </section>
    <section id="timeline" className="hub-section"><MinistryTimeline lang={lang}/></section>
    <section id="gallery" className="hub-section"><h2>{t.gallery}</h2>{lang === "ru" ? <PersonalAlbumPreview context="ministry"/> : <a className="textlink" href="/gallery">{t.gallery} →</a>}{photos?.length ? <MinistryGallery photos={photos.map((p,i) => ({src:p.url,alt:t.gallery + " " + (i+1),download:"/api/download/gallery/"+i}))} lang={lang}/> : <p>{t.empty}</p>}</section>
    <section id="events" className="hub-section"><h2>{t.events}</h2>
      {query.notice && <p role="status">{query.notice === "saved" ? "Событие сохранено." : query.notice === "invalid" ? "Проверьте поля и HTTPS-ссылку." : "Не удалось сохранить событие."}</p>}
      {upcoming.length ? <ul className="hub-list">{upcoming.map(e=><li key={e.id}><h3>{e.title}</h3><p>{dateText(e.date,lang)} {e.time && "· " + e.time} {e.place && "· " + e.place}</p>{e.description && <p>{e.description}</p>}<CalendarButton event={e} lang={lang}/>{safeUrl(e.url) && <a className="textlink" href={safeUrl(e.url)} rel="noopener noreferrer" target="_blank">{t.open} ↗</a>}</li>)}</ul> : <p>{t.empty}</p>}
      <MeetingCalendar events={events} today={today} lang={lang}/>
      <MinistryEventMap events={events.filter(e => validCoordinates(e.lat,e.lon))} lang={lang}/>
      {admin ? <details className="hub-card"><summary>Управление календарём</summary><form action={addEvent} className="hub-form">
        <label>Название<input name="title" required maxLength={100}/></label><label>Дата<input name="date" type="date" required/></label><label>Время (Италия)<input name="time" type="time"/></label><label>Место<input name="place" maxLength={120}/></label><label>Описание<textarea name="description" maxLength={600}/></label><label>Ссылка HTTPS<input name="url" type="url" maxLength={500}/></label>
        <label>Широта места (необязательно, видна публично)<input name="lat" inputMode="decimal" maxLength={24}/></label>
        <label>Долгота места (необязательно, видна публично)<input name="lon" inputMode="decimal" maxLength={24}/></label><button className="btn btn--dark" type="submit">Добавить событие</button>
      </form>{events.map(e=><form key={e.id} action={toggleEvent} style={{marginTop:12}}><input type="hidden" name="id" value={e.id}/><span>{e.date} · {e.title} </span><button className="chip" type="submit">{e.archived ? "Вернуть" : "Скрыть"}</button></form>)}</details> : <a className="textlink" href="/admin">Вход для управления календарём →</a>}
    </section>
    <section id="diary" className="hub-section"><img className="daniil-small" src="/img/daniil-1.webp" alt="" width="76" height="76"/><h2>{t.diary}</h2>{notes.length ? <ul className="hub-list">{notes.map(p=>{const title=p.title || plain(p.html).slice(0,70) || "Заметка"; return <li key={p.id}><h3><a href={"/blog/"+p.id}>{title}</a></h3><p>{plain(p.html).slice(0,160)}</p><MaterialActions href={"/blog/"+p.id} title={title} lang={lang}/></li>})}</ul> : <p>{t.empty}</p>}<a className="textlink" href="/blog">{t.all} →</a></section>
    <section id="books" className="hub-section"><h2>{t.books}</h2>{books.length ? <ul className="hub-list">{books.filter(b=>/^[A-Za-z0-9_-]{1,120}$/.test(b.id)).map(b=><li key={b.id}><h3><a href={"/books/"+b.id}>{b.title}</a></h3><p>{b.description}</p><MaterialActions href={"/books/"+b.id} title={b.title} lang={lang}/></li>)}</ul> : <p>{t.empty}</p>}<a className="textlink" href="/books">{t.all} →</a></section>
    <section id="saved" className="hub-section"><h2>{t.saved}</h2><SavedMaterials lang={lang}/></section>
  </div></main><Footer base="/"/><MainScript/></>
}
