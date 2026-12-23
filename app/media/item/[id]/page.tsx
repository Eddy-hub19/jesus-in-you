import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { isAdmin } from "@/lib/auth"
import { getMediaItem } from "@/lib/media-item"
import { MaterialActions } from "@/components/MinistryTools"
import { SITE_URL } from "@/lib/site"

export const dynamic = "force-dynamic"
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ preview?: string }> }

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params
  const preview = (await searchParams).preview === "1"
  if (preview) return { title: "Предпросмотр", robots: { index: false, follow: false } }
  const item = await getMediaItem(id)
  if (!item || item.hidden) return { title: "Материал не найден", robots: { index: false, follow: false } }
  return {
    title: item.title,
    description: item.description || undefined,
    alternates: { canonical: `${SITE_URL}/media/item/${id}` },
    openGraph: { title: item.title, description: item.description || undefined, url: `${SITE_URL}/media/item/${id}` },
  }
}

export default async function MediaItemPage({ params, searchParams }: Props) {
  const { id } = await params
  const preview = (await searchParams).preview === "1"
  if (preview && !(await isAdmin())) redirect("/admin")
  const item = await getMediaItem(id)
  if (!item || (item.hidden && !preview)) notFound()
  const youtubeId = item.kind === "video" ? /^https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})$/.exec(item.url)?.[1] : undefined
  return <main style={{ maxWidth: 850, margin: "0 auto", padding: "32px 18px 72px", color: "#29241f" }}>
    <nav className="chips" aria-label="Навигация по материалу">
      <a className="chip chip--sky" href={preview ? "/media?manage=1" : "/media"}>{preview ? "← Админка медиатеки" : "← Медиатека"}</a>
      {preview && <a className="chip" href="/admin">Админка сайта</a>}
    </nav>
    {preview && <p role="status" style={{ background: "#fff1c9", padding: 14, borderRadius: 12 }}>Предпросмотр для администратора. {item.hidden ? "Материал скрыт из каталога." : "Материал опубликован."}</p>}
    <article style={{ marginTop: 24 }}>
      <p className="label">{item.category || "Медиатека"}</p>
      <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", lineHeight: 1.15 }}>{item.title}</h1>
      {item.sermon && <dl style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
        {item.sermon.scripture && <div><dt>Место Писания</dt><dd>{item.sermon.scripture}</dd></div>}
        {item.sermon.speaker && <div><dt>Проповедник</dt><dd>{item.sermon.speaker}</dd></div>}
        {item.sermon.minutes && <div><dt>Длительность</dt><dd>{item.sermon.minutes} мин</dd></div>}
      </dl>}
      {item.kind === "photo" && <a href={item.url} target="_blank" rel="noreferrer"><img src={item.url} alt={item.title} style={{ width: "100%", borderRadius: 18 }} /></a>}
      {item.kind === "audio" && <audio src={item.url} controls preload="none" style={{ width: "100%" }} />}
      {item.kind === "video" && item.path ? <video src={item.url} controls preload="none" playsInline style={{ width: "100%", borderRadius: 16 }} /> : youtubeId ? <iframe title={item.title} src={"https://www.youtube-nocookie.com/embed/" + youtubeId} allowFullScreen referrerPolicy="strict-origin-when-cross-origin" style={{ width: "100%", aspectRatio: "16/9", border: 0, borderRadius: 16 }} /> :
        item.kind === "video" && <a className="btn btn--dark" href={item.url} target="_blank" rel="noreferrer">Открыть видео ↗</a>}
      {item.description && <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{item.description}</p>}
      {item.notes && <section style={{ marginTop: 28, padding: "20px clamp(16px, 4vw, 30px)", background: "#fffaf2", border: "1px solid #e8dccb", borderRadius: 18 }}>
        <h2>Конспект проповеди</h2>
        <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.7 }}>{item.notes}</div>
      </section>}
      {!preview && <MaterialActions href={"/media/item/"+item.id} title={item.title} />}
    </article>
  </main>
}
