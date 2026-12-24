import { notFound } from "next/navigation"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { TopicFollow } from "@/components/TopicFollow"
import DiscoveryNav from "@/components/DiscoveryNav"
import TopicCollection from "@/components/TopicCollection"
import { relatedTopics, topicBySlug } from "@/lib/topics"
import { topicCatalog, collectTopic } from "@/lib/topic-catalog"
import s from "@/components/Discovery.module.css"
export const dynamic = "force-dynamic"
type Props = {params:Promise<{slug:string}>}
export async function generateMetadata({params}:Props) {
  const t=topicBySlug((await params).slug)
  return t?{title:t.title,description:t.description,alternates:{canonical:"/topics/"+t.slug,types:{"application/rss+xml":"/feed.xml?topic="+t.slug}}}:{title:"Тема не найдена"}
}
export default async function TopicPage({params}:Props) {
  const t=topicBySlug((await params).slug)
  if(!t) notFound()
  const items=collectTopic(await topicCatalog(),t)
  return <><Sprite/><Header base="/"/><main className={s.shell}>
    <a className="textlink" href="/topics">← Карта тем</a>
    <p className={s.eyebrow}>{t.situation?"Жизненная ситуация":"Тематическая коллекция"}</p>
    <h1 className={s.title}>{t.title}</h1><p className={s.lead}>{t.description}</p><TopicFollow slug={t.slug}/>
    {items.length ? <TopicCollection items={items}/> : <p>Пока нет опубликованных материалов, связанных с этой темой.</p>}
    <h2>Другие темы</h2><div className={s.nav}>{relatedTopics(t.slug).map(x=><a className="chip" key={x.slug} href={"/topics/"+x.slug}>{x.title}</a>)}</div>
    <DiscoveryNav/>
  </main><Footer base="/"/><MainScript/></>
}
