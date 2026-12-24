import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import TopicMap from "@/components/TopicMap"
import DiscoveryNav from "@/components/DiscoveryNav"
import s from "@/components/Discovery.module.css"
export const metadata = {title:"Карта тем и коллекции",alternates:{canonical:"/topics"}}
export default function TopicsPage() {
  return <><Sprite/><Header base="/"/><main className={s.shell}>
    <p className={s.eyebrow}>Библиотека служения</p><h1 className={s.title}>Карта тем</h1>
    <p className={s.lead}>Выберите тему или жизненную ситуацию. В коллекциях собраны связанные статьи, книги, истории и проповеди.</p>
    <TopicMap/><p><a className="textlink" href="/feeds">RSS по темам и форматам →</a></p><DiscoveryNav/>
  </main><Footer base="/"/><MainScript/></>
}
