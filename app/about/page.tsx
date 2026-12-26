import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import PersonalAlbumPreview from "@/components/PersonalPhotoAlbums"
import Story from "@/components/Story"
import ReadingHeading from "@/components/ReadingHeading"
import { getTexts } from "@/lib/texts"

export const revalidate = 60
export const metadata: Metadata = { title: "Обо мне", alternates: { canonical: "/about" } }
export default async function AboutPage() {
  const {about} = await getTexts()
  return <><Sprite/><Header base="/"/><main><section className="blog"><div className="container">
    <article className="article">
      <ReadingHeading title="Обо мне" label="Христос в тебе" back="/#about" backLabel="На главную"/>
      <p><a className="textlink" href="/faith">Во что я верю и чему учу →</a></p>
      <Story text={about || ""}/>
      <a className="textlink" href="/ministry">Моё служение →</a>
    </article>
    <PersonalAlbumPreview context="about"/>
  </div></section></main><Footer base="/"/><MainScript/></>
}
