import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import Story from "@/components/Story"
import ReadingHeading from "@/components/ReadingHeading"
import InviteTools from "@/components/InviteTools"
import { getTexts } from "@/lib/texts"

export const revalidate = 60
export const metadata: Metadata = { title: "Пригласить на служение", description: "Информация о служении Даниила и как обсудить приглашение.", alternates: { canonical: "/invite" } }

export default async function InvitePage() {
  const texts = await getTexts()
  return <><Sprite/><Header base="/"/><main><section className="about"><div className="container">
    <ReadingHeading title="Пригласить на служение" label="Христос в тебе · Связь" back="/" backLabel="На главную" />
    <article className="story__card story__card--sage" style={{ padding: "clamp(20px,4vw,36px)", marginTop: 22 }}>
      <p className="label">О служении</p><h2>{texts.ministry_title}</h2><Story text={texts.ministry_text}/>
      <h2>Как обсудить приглашение</h2><p>Напишите о вашей общине и городе, желаемом формате встречи и предполагаемой дате. Мы обсудим возможность и детали.</p>
      <ul><li>Город и община</li><li>Формат встречи</li><li>Предполагаемая дата</li></ul>
      <a className="btn btn--dark" href="/contact">Перейти к форме связи →</a>
      <InviteTools />
    </article>
  </div></section></main><Footer base="/"/><MainScript/></>
}
