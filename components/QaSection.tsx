import QaAsk from "@/components/QaAsk"
import QaSlider from "@/components/QaSlider"
import { fmt } from "@/lib/posts"
import { mdToHtml } from "@/lib/md"
import { authorOf, getPublishedQA } from "@/lib/questions"

export default async function QaSection() {
  const { available, items } = await getPublishedQA()
  if (!available) return null
  const slides = items.map((q) => ({
    id: q.id,
    who: authorOf(q),
    date: fmt(q.answered_at ?? q.created_at),
    q: q.question,
    aHtml: mdToHtml(q.answer ?? ""),
  }))
  return (
    <section className="qa" id="questions" aria-labelledby="qa-title">
      <div className="container">
        <div className="sec-head reveal">
          <div>
            <h2 id="qa-title">Анонимные вопросы от зрителей<span className="dot">.</span></h2>
            <p>Задай свой вопрос, и я отвечу на него здесь</p>
          </div>
          <a className="textlink" href="/questions">Все вопросы и обсуждения <span aria-hidden="true">→</span></a>
        </div>
        {slides.length > 0 && <QaSlider items={slides} />}
        <QaAsk />
      </div>
    </section>
  )
}
