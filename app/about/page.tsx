import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import PersonalAlbumPreview from "@/components/PersonalPhotoAlbums"
import PersonalTestimonyLibrary from "@/components/PersonalTestimonyLibrary"
import ReadingHeading from "@/components/ReadingHeading"
import Story from "@/components/Story"
import { getCards } from "@/lib/cards"
import { mdToHtml } from "@/lib/md"
import { isBlockStoragePath } from "@/lib/download-path"
import ArticleDownload from "@/components/ArticleDownload"
import { getStories } from "@/lib/stories"
import { STORY_FULL } from "@/lib/texts"
import { personalHistory } from "@/lib/personal-story"

export const revalidate = 60
export const metadata: Metadata = { title: "Мой путь с Богом", description: "Мой путь от рождения до сегодняшнего дня: детство, встреча с Иисусом, личный опыт духовного роста и служение.", alternates: { canonical: "/about" } }
export default async function AboutPage() {
  const [stories, cards] = await Promise.all([getStories(), getCards()])
  const experience = cards.find(c => c.slug === "zhizn-s-bogom" && c.content?.length)
  const conversion = stories.find(story => /как я встретил иисуса/i.test(story.title))
  return <><Sprite/><Header base="/"/><main><section className="blog"><div className="container">
    <article className="article">
      <ReadingHeading title="Мой путь с Богом" label="Личная история" back="/" backLabel="На главную"/>
      <p className="prose">Мой путь от рождения до сегодняшнего дня. История моего детства, поисков смысла жизни, встречи с Иисусом и того, как я продолжаю учиться жить в любви Небесного Отца.</p>
      <p><a className="textlink" href="/ministry">Обо мне и служение →</a> · <a className="textlink" href="/my-testimonies">Мои свидетельства →</a></p>
      <nav aria-label="Главы моего пути" style={{display:"flex",flexWrap:"wrap",gap:"8px 16px",margin:"20px 0"}}><a className="textlink" href="#childhood">Детство и взросление</a><a className="textlink" href="#conversion">Встреча с Иисусом</a>{experience&&<a className="textlink" href="#personal-experience">Мой личный опыт</a>}<a className="textlink" href="#today">Жизнь сегодня</a></nav>
      <h2 id="childhood" style={{scrollMarginTop:100}}>Детство и взросление</h2>
      <PersonalTestimonyLibrary entries={personalHistory} chapters/>
      <section id="conversion" style={{scrollMarginTop:100,marginTop:30}}><h2>Как я встретил Иисуса</h2><Story text={conversion?.body || STORY_FULL}/></section>
      {experience&&<section id="personal-experience" aria-labelledby="experience-title" style={{scrollMarginTop:100,marginTop:30}}>
        <h2 id="experience-title">Мой личный опыт жизни с Богом</h2>
        <p className="prose">Мои слабости, внутренние борьбы, исцеление сердца и духовное формирование.</p>
        {experience.content!.map((b,i)=>b.t==="img"?<figure key={i}><img className="article__img" src={b.url} alt="" loading="lazy"/>{isBlockStoragePath(b.path)&&<figcaption><a className="textlink" href={`/api/download/block/${experience.slug}/${i}`} download>Скачать фото ↓</a></figcaption>}</figure>:<div key={i} className="prose article__prose" dangerouslySetInnerHTML={{__html:mdToHtml(b.v)}}/>)}
        <ArticleDownload title="Мой личный опыт жизни с Богом" text={experience.content!.flatMap(b=>b.t==="text"?[b.v]:[]).join("\n\n")}/>
      </section>}
      <section id="today" style={{scrollMarginTop:100,marginTop:30}}><h2>Моя жизнь со Христом сегодня</h2><div className="prose">
        <p>Сегодня я служу в церкви, делюсь Божьим Словом и помогаю молодёжи познавать Христа. Я продолжаю расти и учиться принимать любовь Небесного Отца, не пытаясь заслужить её своими достижениями.</p>
        <p>Моя история ещё продолжается. Я благодарен Богу за людей, через которых Он помогал мне, и за возможность делиться тем, чему Сам учит меня.</p>
      </div></section>
      <p><a className="textlink" href="/ministry">Больше о моём служении →</a></p>
    </article>
    <PersonalAlbumPreview context="about"/>
  </div></section></main><Footer base="/"/><MainScript/></>
}
