import LivingDaniil from "./LivingDaniil"
import CommunityThread,{PrayerForm} from "./CommunityThread"
import type { Prayer, Comment } from "@/lib/community"
import s from "./Community.module.css"


export default function CommunityPrayers({prayers,comments,available}:{prayers:Prayer[];comments:Comment[];available:boolean}){
  return <section id="prayers" className={s.section} aria-labelledby="prayers-title">
    <div style={{display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"}}><div style={{flex:"0 0 96px",maxWidth:"100%"}}><LivingDaniil rolePortrait="prayer" fallback="/img/daniil-role-prayer-still.webp" waveOnView={false}/></div><div style={{flex:"1 1 200px",minWidth:0}}><h2 id="prayers-title" className="sec-title">Молитвенные нужды<span className="dot">.</span></h2><p>Помолимся друг за друга. Публичные просьбы можно оставлять анонимно, а другие участники могут отвечать и ободрять.</p></div></div>
    {!available?<p role="status">Обсуждения временно недоступны. <a className="textlink" href="/contact">Попросить о молитве лично</a>.</p>:<>
      <div className={s.prayers}>{prayers.map(p=><article key={p.id} className={s.prayer} id={"prayer-"+p.id}>
        <div className={s.byline}><b>{p.display_name||"Аноним"}</b><time dateTime={p.created_at}>{new Date(p.created_at).toLocaleDateString("ru-RU",{timeZone:"Europe/Rome"})}</time></div>
        <p className={s.body}>{p.body}</p><a className="textlink" href={"#prayer-"+p.id}>Ссылка на просьбу</a>
        <CommunityThread topic={{kind:"prayer",id:p.id}} comments={comments.filter(c=>c.topic_id===p.id)}/>
      </article>)}</div>
      {!prayers.length&&<p className="posts-empty">Пока нет опубликованных молитвенных просьб.</p>}
      <h3 id="new-prayer">Оставить молитвенную просьбу для сообщества</h3><PrayerForm/>
      <p><a className="textlink" href="/contact">Хотите обратиться только к Даниилу? Напишите лично.</a></p>
    </>}
  </section>
}
