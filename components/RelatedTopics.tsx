import { matchesTopic, topics } from "@/lib/topics"
export default function RelatedTopics({text}:{text:string}) {
  const related=topics.filter(t=>matchesTopic(text,t)).slice(0,4)
  if(!related.length)return null
  return <section><h2>По этой теме</h2><div className="chips">{related.map(t=><a key={t.slug} className="chip chip--sky" href={"/topics/"+t.slug}>{t.title} →</a>)}</div></section>
}
