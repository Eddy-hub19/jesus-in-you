import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import DiscoveryNav from "@/components/DiscoveryNav"
import { publicSermons } from "@/lib/public-sermons"
import { seriesGroups, seriesKey } from "@/lib/sermon-series"
import s from "@/components/Discovery.module.css"
export const dynamic="force-dynamic"
export const metadata={title:"Серии проповедей",alternates:{canonical:"/sermons",types:{"application/rss+xml":"/feed.xml?type=sermons"}}}
export default async function SermonsPage({searchParams}:{searchParams:Promise<{series?:string}>}) {
  const selected=(await searchParams).series
  const items=await publicSermons(),groups=seriesGroups(items)
  const current=selected?groups.find(g=>seriesKey(g.name)===seriesKey(selected)):undefined
  const singles=items.filter(i=>!i.sermon.series)
  return <><Sprite/><Header base="/"/><main className={s.shell}>
    <p className={s.eyebrow}>Служение · Проповеди</p><h1 className={s.title}>{current?current.name:"Серии проповедей"}</h1>
    <p className={s.lead}>Записи и конспекты служения. Серии объединяют проповеди в порядке частей.</p>
    <p><a className="textlink" href="/feeds">RSS-подписки →</a></p>
    {selected && <a className="textlink" href="/sermons">← Все серии</a>}
    {current ? <ol className={s.list}>{current.items.map(i=><li key={i.id}><span className={s.tag}>{i.sermon.part?"Часть "+i.sermon.part:"Проповедь"}</span><a className="textlink" href={"/media/item/"+i.id}>{i.title} →</a></li>)}</ol> :
      selected ? <p>Серия не найдена.</p> : <>
        <div className={s.grid}>{groups.map((g,i)=><a key={g.name} className={s.card+" "+s[["sky","sage","violet","peach"][i%4]]} href={"/sermons?series="+encodeURIComponent(g.name)}><span className={s.tag}>Серия · {g.items.length}</span><h2>{g.name}</h2><p>Открыть серию →</p></a>)}</div>
        {!groups.length && <p>Серии появятся после добавления названий в админке медиатеки.</p>}
        {singles.length>0&&<><h2>Отдельные проповеди</h2><ul className={s.list}>{singles.map(i=><li key={i.id}><a className="textlink" href={"/media/item/"+i.id}>{i.title} →</a></li>)}</ul></>}
      </>}
    <DiscoveryNav/>
  </main><Footer base="/"/><MainScript/></>
}
