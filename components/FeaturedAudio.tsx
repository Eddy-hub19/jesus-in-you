import { ListenButton } from "@/components/ListeningPlayer"
import { mediaRows } from "@/lib/media-catalog"
import { MEDIA_PREFIX, validMediaId } from "@/lib/media-item"
import type { MediaRecord } from "@/lib/media-item"

export default async function FeaturedAudio() {
  const rows = await mediaRows().catch(() => [])
  const items = rows.flatMap(row => {
    try {
      const item = JSON.parse(row.value) as MediaRecord
      return validMediaId(item.id) && row.key === MEDIA_PREFIX + item.id && item.kind === "audio" && item.featured && !item.hidden && typeof item.url === "string" && /^https:\/\//.test(item.url) ? [item] : []
    } catch { return [] }
  }).sort((a, b) => String(b.created).localeCompare(String(a.created))).slice(0, 3)
  if (!items.length) return null
  return <section className="about" aria-label="Слушать на сайте"><div className="container">
    <div className="sec-head"><h2>Слушать на сайте<span className="dot">.</span></h2></div>
    <div style={{ display: "grid", gap: 16 }}>{items.map(item => <article key={item.id} style={{ background: "#fffaf2", borderRadius: 16, padding: 18 }}>
      <h3>{item.title}</h3><ListenButton track={{id:item.id,title:item.title,url:item.url,href:"/media/item/"+item.id}}/>
      <a className="textlink" href={"/media/item/" + item.id}>Открыть запись →</a>
    </article>)}</div>
    <a className="textlink" href="/media?type=audio">Вся аудиотека →</a>
  </div></section>
}
