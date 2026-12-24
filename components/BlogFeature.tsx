import { fmt,plain, type Post } from "@/lib/posts"
import SectionIcon from "./SectionIcon"
import ReadingMeta from "./ReadingMeta"
import s from "./BlogFeature.module.css"
export default function BlogFeature({post}:{post:Post}) {
  const text=post.blocks?post.blocks.filter(b=>b.t==="text").map(b=>b.v).join(" "):plain(post.html)
  const title=post.title || text.slice(0,85) || "Статья"
  const image=post.blocks?.find(b=>b.t==="img")?.url || post.media.find(m=>m.type==="photo"&&m.url)?.url
  const safe=image&&/^(https:\/\/[^\s]+|\/(?!\/)[^\s]+)$/.test(image)?image:null
  const validDate=Number.isFinite(Date.parse(post.at))
  return <article className={s.feature}>
    <div className={s.art} aria-hidden="true">{safe?<img src={safe} alt="" loading="lazy"/>:<div className={s.placeholder}><SectionIcon kind="blog"/></div>}</div>
    <div className={s.copy}><p className={s.tag}>Из блога {validDate&&<>· <time dateTime={post.at}>{fmt(post.at)}</time></>}</p>
      <h2>{title}</h2><ReadingMeta text={text}/>{text&&<p className={s.excerpt}>{text.slice(0,230)}{text.length>230?"…":""}</p>}
      <a className="btn btn--dark" href={"/blog/"+post.id}>Читать публикацию →</a>
    </div>
  </article>
}
