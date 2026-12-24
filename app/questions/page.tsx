import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import QuestionLibrary from "@/components/QuestionLibrary"
import AskForm from "@/components/AskForm"
import { fmt } from "@/lib/posts"
import { authorOf, getPublishedQA } from "@/lib/questions"
import { getCommunity } from "@/lib/community"
import CommunityPrayers from "@/components/CommunityPrayers"
import s from "@/components/Community.module.css"

export const revalidate = 60
export const metadata: Metadata = { title: "Вопросы", description: "Анонимные вопросы, ответы, молитвенные нужды и обсуждения сообщества", alternates: { canonical: "/questions" } }
export default async function Questions() {
  const [{available,questions,prayers,comments},{items}] = await Promise.all([getCommunity(),getPublishedQA()])
  return <><Sprite/><Header base="/"/><main><section className="qa"><div className="container">
    <div className="sec-head reveal"><div><h1 className="sec-title">Вопросы<span className="dot">.</span></h1><p>Задавайте вопросы, делитесь поддержкой и молитесь друг за друга.</p></div></div>
    <nav className={s.jump} aria-label="Обсуждения"><a className="chip" href="#ask">Задать вопрос</a><a className="chip" href="#prayers">Молитвенные нужды</a></nav>
    <section aria-label="Обсуждения сообщества">
      <h2 className="sec-title">Открытые обсуждения</h2>
      {!available?<p role="status">Обсуждения временно недоступны. Вы по-прежнему можете задать вопрос Даниилу.</p>:questions.length?<QuestionLibrary available comments={comments} items={questions.map(q=>({id:String(q.id),who:q.display_name||"Аноним",date:fmt(q.created_at),question:q.body,answer:q.answer??""}))}/>:<p className="posts-empty">Пока нет опубликованных обсуждений. Задайте первый вопрос.</p>}
    </section>
    {items.length>0&&<section aria-label="Ответы Даниила"><h2 className="sec-title">Библиотека ответов Даниила</h2><QuestionLibrary items={items.map(q=>({id:String(q.id),who:authorOf(q),date:fmt(q.answered_at??q.created_at),question:q.question,answer:q.answer??""}))}/></section>}
    <section id="ask" aria-label="Задать вопрос"><AskForm community={available}/></section>
    <CommunityPrayers prayers={prayers} comments={comments} available={available}/>
  </div></section></main><Footer base="/"/><MainScript/></>
}
