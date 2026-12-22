import { Fragment } from "react"
import { getMediaItem } from "@/lib/media-item"
import { textToHtml } from "@/lib/posts"

export default async function PostMediaText({ text }: { text: string }) {
  const parts = text.split(/(\[\[media:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\]\])/g)
  const rendered = await Promise.all(parts.map(async (part, index) => {
    const match = part.match(/^\[\[media:([0-9a-f-]{36})\]\]$/)
    if (!match) return <div key={index} className="post__text post__text--full" dangerouslySetInnerHTML={{ __html: textToHtml(part) }} />
    const item = await getMediaItem(match[1]).catch(() => null)
    if (!item || item.hidden || !/^https:\/\//.test(item.url)) return null
    return <figure key={index}>
      {item.kind === "audio" ? <audio controls preload="none" src={item.url} style={{ width: "100%" }} /> :
       item.kind === "video" && item.path ? <video controls preload="none" playsInline src={item.url} style={{ width: "100%" }} /> :
       item.kind === "photo" ? <img src={item.url} alt={item.title} loading="lazy" style={{ maxWidth: "100%" }} /> : null}
      <figcaption><a className="textlink" href={"/media/item/" + item.id}>{item.title} →</a></figcaption>
    </figure>
  }))
  return <>{rendered.map((part, i) => <Fragment key={i}>{part}</Fragment>)}</>
}
