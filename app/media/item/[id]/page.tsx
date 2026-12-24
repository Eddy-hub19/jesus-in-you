import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { isAdmin } from "@/lib/auth"
import { getMediaItem } from "@/lib/media-item"
import { MaterialActions } from "@/components/MinistryTools"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import ReadingExperience from "@/components/ReadingExperience"
import { ReadingTracker } from "@/components/ReadingHistory"
import ArticleDownload from "@/components/ArticleDownload"
import { mediaStorageBucket } from "@/lib/download-path"
import RelatedMaterials from "@/components/RelatedMaterials"
import RelatedTopics from "@/components/RelatedTopics"
import QuoteCardMaker from "@/components/QuoteCardMaker"
import { ListenButton } from "@/components/ListeningPlayer"
import { publicSermons } from "@/lib/public-sermons"
import { seriesGroups, seriesKey } from "@/lib/sermon-series"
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
  const group = !preview && item.sermon?.series ? seriesGroups(await publicSermons()).find(g=>seriesKey(g.name)===seriesKey(item.sermon!.series!)) : undefined
  const position = group?.items.findIndex(i=>i.id===id) ?? -1
  const previous = position>0 ? group?.items[position-1] : undefined
  const next = position>=0 ? group?.items[position+1] : undefined
  return <><Sprite/><Header base="/"/>{!preview&&<ReadingTracker href={"/media/item/"+id} title={item.title}/>}<main style={{ maxWidth: 850, margin: "0 auto", padding: "32px 18px 72px", color: "#29241f" }}>
    <nav className="chips" aria-label="Навигация по материалу">
      <a className="chip chip--sky" href={preview ? "/media?manage=1" : "/media"}>{preview ? "← Админка медиатеки" : "← Медиатека"}</a>
      {preview && <a className="chip" href="/admin">Админка сайта</a>}
    </nav>
    {preview && <p role="status" style={{ background: "#fff1c9", padding: 14, borderRadius: 12 }}>Предпросмотр для администратора. {item.hidden ? "Материал скрыт из каталога." : "Материал опубликован."}</p>}
    <article style={{ marginTop: 24 }}>
      <p className="label">{item.category || "Медиатека"}</p>
      <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", lineHeight: 1.15 }}>{item.title}</h1>
      {group && <p><a className="textlink" href={"/sermons?series="+encodeURIComponent(group.name)}>Серия · {group.name}</a>{item.sermon?.part ? " · Часть "+item.sermon.part : ""}</p>}
      {item.sermon && <dl style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
        {item.sermon.scripture && <div><dt>Место Писания</dt><dd>{item.sermon.scripture}</dd></div>}
        {item.sermon.speaker && <div><dt>Проповедник</dt><dd>{item.sermon.speaker}</dd></div>}
        {item.sermon.minutes && <div><dt>Длительность</dt><dd>{item.sermon.minutes} мин</dd></div>}
      </dl>}
      {item.kind === "photo" && <a href={item.url} target="_blank" rel="noreferrer"><img src={item.url} alt={item.title} style={{ width: "100%", borderRadius: 18 }} /></a>}
      {item.kind === "audio" && (preview ? <audio src={item.url} controls preload="none"/> : <ListenButton track={{id, title:item.title, url:item.url, href:"/media/item/"+id}} />)}
      {item.kind === "video" && item.path ? <video src={item.url} controls preload="none" playsInline style={{ width: "100%", borderRadius: 16 }} /> : youtubeId ? <iframe title={item.title} src={"https://www.youtube-nocookie.com/embed/" + youtubeId} allowFullScreen referrerPolicy="strict-origin-when-cross-origin" style={{ width: "100%", aspectRatio: "16/9", border: 0, borderRadius: 16 }} /> :
        item.kind === "video" && <a className="btn btn--dark" href={item.url} target="_blank" rel="noreferrer">Открыть видео ↗</a>}
      {!preview&&item.path&&mediaStorageBucket(item.kind,item.path)&&<p><a className="chip chip--sky" href={"/api/download/media/"+id} download>Скачать файл ↓</a></p>}
      {item.description && <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{item.description}</p>}
      {item.notes && <section style={{ marginTop: 28, padding: "20px clamp(16px, 4vw, 30px)", background: "#fffaf2", border: "1px solid #e8dccb", borderRadius: 18 }}>
        <h2>Конспект проповеди</h2>
        {preview ? <div style={{whiteSpace:"pre-wrap"}}>{item.notes}</div> : <ReadingExperience href={"/media/item/"+id}><div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: "inherit" }}>{item.notes}</div></ReadingExperience>}
        {!preview&&<><ArticleDownload title={item.title} text={item.notes}/><QuoteCardMaker title={item.title} text={item.notes}/></>}
      </section>}
      {group&&<nav className="chips" aria-label="Части серии">{previous&&<a className="chip" href={"/media/item/"+previous.id}>← Предыдущая</a>}{next&&<a className="chip chip--sage" href={"/media/item/"+next.id}>Следующая →</a>}</nav>}
      {!preview&&<RelatedMaterials href={"/media/item/"+id} text={[item.title,item.description,item.notes,item.sermon?.scripture,item.sermon?.series].join(" ")}/>}
      {!preview&&<RelatedTopics text={[item.title,item.description,item.notes,item.sermon?.scripture,item.sermon?.series].join(" ")}/>}
      {!preview && <MaterialActions href={"/media/item/"+item.id} title={item.title} />}
    </article>
  </main><Footer base="/"/><MainScript/></>
}
