import type { Metadata } from "next"
import PersonalAlbumPreview from "@/components/PersonalPhotoAlbums"
import PersonalTestimonyLibrary from "@/components/PersonalTestimonyLibrary"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"

export const metadata: Metadata = { title: "Мои свидетельства", description: "Личные свидетельства Даниила о жизни с Богом.", alternates: { canonical: "/my-testimonies" } }

import { personalTestimonies } from "@/lib/personal-story"

export default function MyTestimonies() {
  return <><Sprite/><Header base="/"/><main><section className="about"><div className="container">
    <a className="textlink" href="/#home-start">← На главную</a>
    <div className="sec-head"><div><h1>Мои свидетельства<span className="dot">.</span></h1><p>Отдельные события моей жизни, в которых я увидел Божью заботу, любовь и помощь.</p></div></div>
    <p>Шрифт и размер текста можно выбрать в настройках чтения вверху страницы.</p>
    <PersonalTestimonyLibrary entries={personalTestimonies} redirectLegacy/>
    <p><a className="textlink" href="/about">Мой путь с Богом — автобиография →</a></p>
    <PersonalAlbumPreview context="testimonies"/>
  </div></section></main><Footer base="/"/><MainScript/></>
}
