import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { fmt } from "@/lib/posts"
import { mdToHtml } from "@/lib/md"
import { authorOf, getPublishedQA } from "@/lib/questions"

export const revalidate = 60
export const metadata: Metadata = { title: "Вопросы", description: "Вопросы и ответы о вере", alternates: { canonical: "/questions" } }

export default async function Questions() {
  const { items } = await getPublishedQA()
  return (
    <>
      <Sprite />
      <Header base="/" />
      <main>
        <section className="qa">
          <div className="container">
            <div className="sec-head reveal">
              <div>
                <h1 className="sec-title">Вопросы<span className="dot">.</span></h1>
                <p>Все вопросы и ответы</p>
              </div>
            </div>
            {items.length ? (
              <div className="qa__list">
                {items.map((q) => (
                  <article className="qa__slide" key={q.id}>
                    <p className="qa__who"><span className="qa__ava" aria-hidden="true">{authorOf(q).trim().charAt(0).toUpperCase()}</span><b>{authorOf(q)}</b><time>{fmt(q.answered_at ?? q.created_at)}</time></p>
                    <h3 className="qa__q">{q.question}</h3>
                    <div className="qa__ans">
                      <span className="qa__label">Ответ:</span>
                      <div className="qa__a qa__a--full prose" dangerouslySetInnerHTML={{ __html: mdToHtml(q.answer ?? "") }} />
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="posts-empty">Пока нет вопросов.</p>
            )}
          </div>
        </section>
      </main>
      <Footer base="/" />
      <MainScript />
    </>
  )
}
