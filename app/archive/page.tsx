import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import DiscoveryNav from "@/components/DiscoveryNav"
import { publicSermons } from "@/lib/public-sermons"
import s from "@/components/Discovery.module.css"
export const dynamic="force-dynamic"
export const metadata={title:"Архив служения",alternates:{canonical:"/archive"}}
export default async function ArchivePage({searchParams}:{searchParams:Promise<{year?:string;place?:string;type?:string;event?:string}>}) {
  const p=await searchParams,items=await publicSermons()
  const date=(i:typeof items[number])=>i.sermon.eventDate || i.created.slice(0,10)
  const years=[...new Set(items.map(i=>date(i).slice(0,4)).filter(x=>/^\d{4}$/.test(x)))].sort().reverse()
  const places=[...new Set(items.flatMap(i=>i.sermon.eventPlace?[i.sermon.eventPlace]:[]))].sort((a,b)=>a.localeCompare(b,"ru"))
  const events=[...new Set(items.flatMap(i=>i.sermon.eventType?[i.sermon.eventType]:[]))].sort()
  const filtered=items.filter(i=>(!p.year||date(i).startsWith(p.year))&&(!p.place||i.sermon.eventPlace===p.place)&&(!p.type||i.kind===p.type)&&(!p.event||i.sermon.eventType===p.event)).sort((a,b)=>date(b).localeCompare(date(a)))
  return <><Sprite/><Header base="/"/><main className={s.shell}><p className={s.eyebrow}>Портфолио служения</p><h1 className={s.title}>Архив служения</h1>
    <p className={s.lead}>Проповеди по году, месту и формату. Если дата встречи не указана, показывается дата публикации.</p>
    <form className={s.filters} method="get">
      <label>Год<select name="year" defaultValue={p.year||""}><option value="">Все годы</option>{years.map(y=><option key={y}>{y}</option>)}</select></label>
      <label>Место<select name="place" defaultValue={p.place||""}><option value="">Все места</option>{places.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Формат<select name="type" defaultValue={p.type||""}><option value="">Все форматы</option><option value="audio">Аудио</option><option value="video">Видео</option></select></label>
      <label>Событие<select name="event" defaultValue={p.event||""}><option value="">Все события</option>{events.map(x=><option key={x}>{x}</option>)}</select></label>
      <button className="chip chip--sage">Показать</button><a className="chip" href="/archive">Сбросить</a>
    </form>
    {filtered.length?years.filter(y=>filtered.some(i=>date(i).startsWith(y))).map(y=><section key={y}><h2>{y}</h2><div className={s.grid}>
      {filtered.filter(i=>date(i).startsWith(y)).map(i=><a key={i.id} className={s.card} href={"/media/item/"+i.id}><span className={s.tag}>{i.kind==="audio"?"Аудио":"Видео"} · {i.sermon.eventDate?"Дата служения":"Публикация"} {date(i)}</span><h3>{i.title}</h3>{(i.sermon.eventPlace||i.sermon.eventType)&&<p>{[i.sermon.eventPlace,i.sermon.eventType].filter(Boolean).join(" · ")}</p>}</a>)}
    </div></section>):<p>По выбранным условиям материалов нет.</p>}
    <DiscoveryNav/>
  </main><Footer base="/"/><MainScript/></>
}
