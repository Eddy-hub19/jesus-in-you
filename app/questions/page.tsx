import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import QuestionLibrary from "@/components/QuestionLibrary"
import AskForm from "@/components/AskForm"
import { fmt } from "@/lib/posts"
import { authorOf, getPublishedQA } from "@/lib/questions"

export const revalidate = 60
export const metadata: Metadata = { title: "Вопросы", description: "Вопросы и ответы о вере", alternates: { canonical: "/questions" } }
export default async function Questions() {
  const { items } = await getPublishedQA()
  return <><Sprite/><Header base="/"/><main><section className="qa"><div className="container">
    <div className="sec-head reveal"><div><h1 className="sec-title">Вопросы<span className="dot">.</span></h1><p>Все вопросы и ответы</p></div></div>
    {items.length ? <QuestionLibrary items={items.map(q=>({id:String(q.id),who:authorOf(q),date:fmt(q.answered_at ?? q.created_at),question:q.question,answer:q.answer ?? ""}))}/> :
      <p className="posts-empty">Пока нет вопросов.</p>}
    <section id="ask" aria-label="Задать вопрос"><AskForm/></section>
  </div></section></main><Footer base="/"/><MainScript/></>
}
