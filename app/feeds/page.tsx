import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import FeedLink from "@/components/FeedLink"
import { topics } from "@/lib/topics"
import s from "@/components/Discovery.module.css"

export const metadata={title:"RSS-подписки",description:"Ленты публикаций и тематические RSS-подписки.",alternates:{canonical:"/feeds"}}
export default function FeedsPage() {
  return <><Sprite/><Header base="/"/><main className={s.shell}>
    <p className={s.eyebrow}>Библиотека служения</p><h1 className={s.title}>RSS-подписки</h1>
    <p className={s.lead}>Добавьте ссылку в RSS-ридер, чтобы получать новые публикации в одном месте. Подписка не требует регистрации на сайте.</p>
    <section><h2>Все публикации</h2><FeedLink href="/feed.xml" label="Открыть RSS"/></section>
    <section><h2>По формату</h2><div className={s.grid}>
      <article className={s.card}><h3>Блог</h3><FeedLink href="/feed.xml?type=blog" label="RSS блога"/></article>
      <article className={s.card}><h3>Проповеди</h3><FeedLink href="/feed.xml?type=sermons" label="RSS проповедей"/></article>
    </div></section>
    <section><h2>По темам</h2><div className={s.grid}>{topics.map(t=><article key={t.slug} className={s.card}>
      <h3><a className="textlink" href={"/topics/"+t.slug}>{t.title}</a></h3>
      <FeedLink href={"/feed.xml?topic="+t.slug} label="RSS темы"/>
    </article>)}</div></section>
  </main><Footer base="/"/><MainScript/></>
}
