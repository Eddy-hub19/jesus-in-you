import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import PersonalAlbumPreview from "@/components/PersonalPhotoAlbums"
import PersonalTestimonyLibrary from "@/components/PersonalTestimonyLibrary"
import ReadingHeading from "@/components/ReadingHeading"
import Story from "@/components/Story"
import { getStories } from "@/lib/stories"
import { STORY_FULL } from "@/lib/texts"
import { personalHistory } from "@/lib/personal-story"

export const revalidate = 60
export const metadata: Metadata = { title: "Мой путь с Богом", description: "Мой путь от рождения до сегодняшнего дня.", alternates: { canonical: "/about" } }
export default async function AboutPage() {
  const stories = await getStories()
  const conversion = stories.find(story => /как я встретил иисуса/i.test(story.title))
  return <><Sprite/><Header base="/"/><main><section className="blog"><div className="container">
    <article className="article">
      <ReadingHeading title="Мой путь с Богом" label="Личная история" back="/" backLabel="На главную"/>
      <p className="prose">Мой путь от рождения до сегодняшнего дня. История моего детства, поисков смысла жизни, встречи с Иисусом и того, как я продолжаю учиться жить в любви Небесного Отца.</p>
      <p><a className="textlink" href="/ministry">Обо мне и служение →</a> · <a className="textlink" href="/my-testimonies">Мои свидетельства →</a></p>
      <h2>Детство и взросление</h2>
      <PersonalTestimonyLibrary entries={personalHistory} chapters/>
      <section id="conversion" style={{scrollMarginTop:100,marginTop:30}}><h2>Как я встретил Иисуса</h2><Story text={conversion?.body || STORY_FULL}/></section>
      <section id="today" style={{scrollMarginTop:100,marginTop:30}}><h2>Моя жизнь со Христом сегодня</h2><div className="prose">
        <p>Сегодня я служу в церкви, делюсь Божьим Словом и помогаю молодёжи познавать Христа. Я продолжаю расти и учиться принимать любовь Небесного Отца, не пытаясь заслужить её своими достижениями.</p>
        <p>Моя история ещё продолжается. Я благодарен Богу за людей, через которых Он помогал мне, и за возможность делиться тем, чему Сам учит меня.</p>
      </div></section>
      <p><a className="textlink" href="/ministry">Больше о моём служении →</a></p>
    </article>
    <PersonalAlbumPreview context="about"/>
  </div></section></main><Footer base="/"/><MainScript/></>
}
