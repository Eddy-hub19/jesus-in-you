import PersonalShelf from "@/components/PersonalShelf"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { SavedMaterials } from "@/components/MinistryTools"
import { ReadingHistory } from "@/components/ReadingHistory"
import { FollowedTopics } from "@/components/TopicFollow"
import DiscoveryNav from "@/components/DiscoveryNav"
import { topics } from "@/lib/topics"
import { topicCatalog, collectTopic } from "@/lib/topic-catalog"
import s from "@/components/Discovery.module.css"
export const dynamic="force-dynamic"
export const metadata={title:"Моя библиотека",robots:{index:false,follow:true}}
export default async function SavedPage() {
  const catalog=await topicCatalog()
  const feed=topics.map(t=>({slug:t.slug,title:t.title,items:collectTopic(catalog,t).flatMap(i=>i.date?[{href:i.href,title:i.title,date:i.date}]:[])}))
  return <><Sprite/><Header base="/"/><main className={s.shell}><p className={s.eyebrow}>На этом устройстве</p>
    <h1 className={s.title}>Моя библиотека</h1><p className={s.lead}>Избранное, история открытых материалов и подписки сохраняются в этом браузере.</p>
    <PersonalShelf/>
    <section><h2>Избранное</h2><SavedMaterials/></section><ReadingHistory/>
    <section><h2>Подписки на темы</h2><FollowedTopics feed={feed}/></section><DiscoveryNav/>
  </main><Footer base="/"/><MainScript/></>
}
