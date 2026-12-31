import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import ReadingHeading from "@/components/ReadingHeading"
import Testimonies from "@/components/Testimonies"
import { authorOf, getPublishedTestimonies, TESTIMONY_PREFIX } from "@/lib/questions"

export const revalidate = 60
export const metadata: Metadata = { title: "Свидетельства сообщества", description: "Опубликованные свидетельства посетителей сайта «Христос в тебе». Публикация проходит модерацию.", alternates: { canonical: "/community-testimonies" } }

export default async function CommunityTestimoniesPage() {
  const testimonies = await getPublishedTestimonies()
  return <><Sprite/><Header base="/"/><main><section className="about"><div className="container">
    <ReadingHeading title="Свидетельства сообщества" label="Христос в тебе · Истории надежды" back="/#testimonies" backLabel="На главную" />
    <p style={{ maxWidth: 720, lineHeight: 1.7 }}>Здесь отображаются только свидетельства, прошедшие проверку перед публикацией. Имя показывается только с разрешения автора; иначе публикация остаётся анонимной.</p>
    {testimonies.length ? <div style={{ display: "grid", gap: 16, marginTop: 24 }}>{testimonies.map(item => <article className="story__card story__card--sage" key={item.id} id={"testimony-"+item.id} style={{ padding: 24, scrollMarginTop: 110 }}><p className="label">Свидетельство · {authorOf(item)}</p><p style={{ whiteSpace: "pre-wrap", lineHeight: 1.75 }}>{item.question.slice(TESTIMONY_PREFIX.length)}</p>{item.answer?.trim() && <div style={{ borderTop: "1px solid #d6ddcf", paddingTop: 14, marginTop: 16 }}><strong>Комментарий модератора</strong><p style={{ whiteSpace: "pre-wrap" }}>{item.answer}</p></div>}</article>)}</div> : <article className="story__card" style={{ padding: 24, marginTop: 20 }}><h2>Пока опубликованных свидетельств нет</h2><p>Если хочешь, поделись своей историей. Перед появлением на сайте её прочитает модератор.</p><a className="btn btn--dark" href="#share-testimony">Написать свидетельство →</a></article>}
    <Testimonies testimonies={[]} formOnly/>
  </div></section></main><Footer base="/"/><MainScript/></>
}
