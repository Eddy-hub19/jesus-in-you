import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import MinistryGallery from "@/components/MinistryGallery"
import { PersonalPhotoAlbums } from "@/components/PersonalPhotoAlbums"
import ReadingHeading from "@/components/ReadingHeading"
import { getMinistryPhotos } from "@/lib/cards"

export const revalidate = 60
export const metadata: Metadata = { title: "Галерея служения", alternates: { canonical: "/gallery" } }
export default async function GalleryPage() {
  const photos = await getMinistryPhotos()
  const items = photos === null ? [{src: "/img/ministry.jpg", alt: "Беседа о вере на городской площади", download:"/img/ministry.jpg"}]
    : photos.map((p, i) => ({src: p.url, alt: `Фотография служения ${i + 1}`, download:"/api/download/gallery/"+i}))
  return <><Sprite/><Header base="/"/><main><section className="about"><div className="container">
    <ReadingHeading title="Галерея служения" label="Христос в тебе · Фотографии" back="/#life-gallery" backLabel="К галерее на главной"/>
    <p>Открой фотографию, чтобы посмотреть её крупнее. В галерее можно листать снимки.</p>
    <PersonalPhotoAlbums/>
    <h2>Галерея служения</h2>
    {items.length ? <MinistryGallery photos={items} presentation/> : <p>Фотографии пока не опубликованы.</p>}
    <p><a className="textlink" href="/visual-search">Найти похожие цвета на фото →</a></p>
    <p><a className="textlink" href="/ministry">О моём служении →</a></p>
  </div></section></main><Footer base="/"/><MainScript/></>
}
