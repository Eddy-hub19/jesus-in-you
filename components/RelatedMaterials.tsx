import { cache } from "react"
import { topicCatalog } from "@/lib/topic-catalog"
import { relatedMaterials } from "@/lib/related-materials"

const catalog=cache(topicCatalog)
export default async function RelatedMaterials({text,href}:{text:string;href:string}) {
  const items=relatedMaterials(await catalog().catch(()=>[]),text,href)
  if(!items.length)return null
  return <section aria-label="Связанные материалы" style={{margin:"26px 0"}}>
    <h2>Продолжить знакомство</h2>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,200px),1fr))",gap:12}}>
      {items.map(i=><a key={i.href} className="story__card" href={i.href} style={{padding:16,textDecoration:"none",color:"inherit"}}>
        <span className="label">{i.kind}</span><h3>{i.title}</h3><span className="textlink">Открыть →</span>
      </a>)}
    </div>
  </section>
}
