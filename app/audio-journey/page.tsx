import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import ReadingHeading from "@/components/ReadingHeading"
import { mediaRows } from "@/lib/media-catalog"
import { MEDIA_PREFIX, validMediaId, type MediaRecord } from "@/lib/media-item"

export const revalidate = 60
export const metadata: Metadata = { title: "Аудиоистория служения", description: "Личные аудиоистории о вере и служении.", alternates: { canonical: "/audio-journey" } }

async function getAudioJourney() {
  try {
    const rows = await mediaRows()
    return rows.flatMap(row => {
      try {
        const item = JSON.parse(row.value) as MediaRecord
        if (row.key !== MEDIA_PREFIX + item.id || !validMediaId(item.id) || item.kind !== "audio" || item.hidden || !["Аудиоистория служения", "История служения"].includes(item.category) || typeof item.url !== "string") return []
        const url = new URL(item.url)
        if (url.protocol !== "https:") return []
        return [{ id: item.id, title: item.title, description: item.description, url: item.url, created: item.created }]
      } catch { return [] }
    }).sort((a, b) => String(a.created).localeCompare(String(b.created)))
  } catch { return null }
}

export default async function AudioJourneyPage() {
  const items = await getAudioJourney()
  return <><Sprite/><Header base="/"/><main><section className="about"><div className="container">
    <ReadingHeading title="Аудиоистория служения" label="Христос в тебе · Голосом" back="/ministry" backLabel="Моё служение" />
    <p style={{ maxWidth: 720, lineHeight: 1.7 }}>Здесь будут собираться личные аудиозаписи о пути веры и служении. Каждая запись появится после загрузки в медиатеку.</p>
    {items === null ? <p role="status">Аудиотека временно недоступна. Попробуйте позже.</p> : items.length ? <div style={{ display: "grid", gap: 16, marginTop: 24 }}>{items.map((item, index) => <article className="story__card" key={item.id} style={{ padding: 20 }}><p className="label">Часть {index + 1}</p><h2>{item.title}</h2>{item.description && <p style={{ whiteSpace: "pre-wrap" }}>{item.description}</p>}<audio controls preload="none" src={item.url} style={{ width: "100%" }}>Ваш браузер не поддерживает аудио.</audio></article>)}</div> : <article className="story__card story__card--sage" style={{ padding: 24, marginTop: 20 }}><h2>Записи появятся здесь</h2><p>Пока личные аудиоистории не загружены. Послушайте доступные аудиоматериалы служения в медиатеке.</p><a className="btn btn--dark" href="/media?type=audio">Открыть аудиотеку →</a></article>}
  </div></section></main><Footer base="/"/><MainScript/></>
}
