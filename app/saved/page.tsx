import PersonalShelf from "@/components/PersonalShelf"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { SavedMaterials } from "@/components/MinistryTools"
import { ReadingHistory } from "@/components/ReadingHistory"
import { FollowedTopics } from "@/components/TopicFollow"
import DiscoveryNav from "@/components/DiscoveryNav"
import { matchesTopic, topics } from "@/lib/topics"
import { publishedWords } from "@/lib/daily-word"
import { getPublishedTestimonies, TESTIMONY_PREFIX } from "@/lib/questions"
import { topicCatalog, collectTopic } from "@/lib/topic-catalog"
import s from "@/components/Discovery.module.css"
export const dynamic="force-dynamic"
export const metadata={title:"Мой путь · личная библиотека",robots:{index:false,follow:true}}
export default async function SavedPage() {
  const [catalog,testimonies]=await Promise.all([topicCatalog(),getPublishedTestimonies()])
  const words=publishedWords(90)
  const feed=topics.map(t=>({slug:t.slug,title:t.title,items:[
    ...collectTopic(catalog,t).flatMap(i=>i.date?[{href:i.href,title:i.title,date:i.date}]:[]),
    ...words.filter(w=>matchesTopic([w.title,w.verse,w.explanation].join(" "),t)).map(w=>({href:"/word/"+w.date,title:w.title,date:w.date+"T00:00:00+01:00"})),
    ...testimonies.filter(q=>q.is_published&&q.question.startsWith(TESTIMONY_PREFIX)&&matchesTopic(q.question.slice(TESTIMONY_PREFIX.length),t)).map(q=>({href:"/community-testimonies#testimony-"+q.id,title:"Свидетельство о Божьей благости",date:q.answered_at||q.created_at})),
  ].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))}))
  return <><Sprite/><Header base="/"/><main className={s.shell}><p className={s.eyebrow}>На этом устройстве</p>
    <h1 className={s.title}>Мой путь</h1><p className={s.lead}>Твоё личное пространство для чтения, размышления и молитвы. Избранное, история, темы и дневники хранятся в этом браузере, без регистрации и синхронизации.</p>
    <p><a className="btn btn--accent" href="/account">Мой аккаунт · синхронизация →</a></p><nav className="ci-path-grid" aria-label="Моё духовное пространство">
      {[["#recent","Продолжить чтение","Недавно открытые материалы"],["#my-saved","Избранное","Книги, статьи и проповеди"],["/journal","Мои дневники","Размышления и молитвы"],["#my-collections","Личные подборки","Материалы по твоим темам"],["#my-topics","Подписки","Новые материалы тем"],["/favorite-verses","Избранные стихи","Слова Писания"],["/reading-plans","Планы чтения","Чтение Библии"],["/blog?view=feed","Новые публикации","Единая лента"]].map(([href,title,description])=><a href={href} key={href}><strong>{title}</strong><small>{description}</small><span aria-hidden="true">→</span></a>)}
    </nav>
    <div className="ci-path-section" id="recent"><ReadingHistory/></div>
    <section className="ci-path-section" id="my-saved"><h2>Избранное</h2><SavedMaterials/></section>
    <div className="ci-path-section" id="my-collections"><PersonalShelf/></div>
    <section className="ci-path-section" id="my-topics"><h2>Подписки на темы</h2><FollowedTopics feed={feed}/></section><DiscoveryNav/>
  </main><Footer base="/"/><MainScript/></>
}
