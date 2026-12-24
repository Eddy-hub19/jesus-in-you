import ReadingExperience from "@/components/ReadingExperience"
import { ReadingTracker } from "@/components/ReadingHistory"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import ArticleDownload from "@/components/ArticleDownload"
import Story from "@/components/Story"
import StoryScenes from "@/components/StoryScenes"
import QuoteCardMaker from "@/components/QuoteCardMaker"
import RelatedMaterials from "@/components/RelatedMaterials"
import { storyScenes } from "@/lib/story-scenes"
import ReadingHeading from "@/components/ReadingHeading"
import { getStories } from "@/lib/stories"
import { getSections } from "@/lib/sections"

export const revalidate = 60
type Params = { kind: string; index: string }
async function load({kind, index}: Params) {
  if (!/^(0|[1-9]\d?)$/.test(index) || !["story", "section"].includes(kind)) return null
  const items = kind === "story" ? await getStories() : await getSections()
  return items[Number(index)] || null
}
export async function generateMetadata({params}: {params: Promise<Params>}): Promise<Metadata> {
  const p = await params, item = await load(p)
  return item ? {title: item.title, alternates: {canonical: `/read/${p.kind}/${p.index}`}} : {title: "Материал не найден"}
}
export default async function ReadPage({params}: {params: Promise<Params>}) {
  const p = await params, item = await load(p)
  if (!item) notFound()
  const back = p.kind === "story" ? (/как я встретил иисуса/i.test(item.title) ? "/#story" : `/#story-${Number(p.index) + 1}`) : `/#section-${Number(p.index) + 1}`
  return <><ReadingTracker href={"/read/"+p.kind+"/"+p.index} title={item.title}/><Sprite/><Header base="/"/><main><section className="blog"><div className="container">
    <article className="article">
      <ReadingHeading title={item.title} label={p.kind === "story" ? "Личная история" : "Христос в тебе"} back={back} backLabel="К разделу на главной"/>
      <ReadingExperience href={"/read/"+p.kind+"/"+p.index}>
        {p.kind === "story" ? <StoryScenes full={<Story text={item.body}/>} scenes={storyScenes(item.body).map((scene,i)=><Story key={i} text={scene}/>)} /> : <Story text={item.body}/>}
      </ReadingExperience>
      <QuoteCardMaker title={item.title} text={item.body}/>
      <RelatedMaterials text={item.title+" "+item.body} href={"/read/"+p.kind+"/"+p.index}/>
      <ArticleDownload title={item.title} text={item.body}/>
      <a className="textlink" href="/">На главную →</a>
    </article>
  </div></section></main><Footer base="/"/><MainScript/></>
}
