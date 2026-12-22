import Link from "next/link"
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"
import { WordGrid } from "@/components/DailyWord"
import { displayWordDate, getDailyWord, publishedCount, publishedWords } from "@/lib/daily-word"

export const dynamic = "force-dynamic"
type Props = {
  params: Promise<{ date?: string[] }>
  searchParams: Promise<{ page?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params
  const word = date?.length === 1 ? getDailyWord(date[0]) : null
  return { title: word ? word.title : "Слово на сегодня", description: word?.explanation ?? "Ежедневные библейские размышления и молитвы." }
}

export default async function WordPage({ params, searchParams }: Props) {
  const { date } = await params
  if (date && date.length !== 1) notFound()
  const word = date ? getDailyWord(date[0]) : null
  if (date && !word) notFound()
  const requested = (await searchParams).page ?? "1"
  const page = /^\d+$/.test(requested) ? Number(requested) : 1
  const count = publishedCount()
  const size = 12
  const pages = Math.max(1, Math.ceil(count / size))
  if (!Number.isSafeInteger(page) || page < 1 || page > pages) notFound()
  return <>
    <Sprite /><Header base="/" />
    <main className="homepage">
      <section className="blog"><div className="container">
        {word ? <article className="story__card" style={{ padding: "clamp(20px, 4vw, 42px)", maxWidth: 800, margin: "auto" }}>
          <Link className="textlink" href="/word">← Все размышления</Link>
          <p><time dateTime={word.date}>{displayWordDate(word.date)}</time></p>
          <h1>{word.title}</h1>
          <blockquote><p>«{word.verse}»</p><footer>{word.reference} · Синодальный перевод</footer></blockquote>
          <h2>Размышление над Словом</h2><p>{word.explanation}</p>
          <h2>Вопросы для размышления</h2><ol>{word.questions.map(q => <li key={q}>{q}</li>)}</ol>
          <h2>Молитва</h2><p>{word.prayer}</p>
          <Link className="textlink" href="/#daily-word">На главную →</Link>
        </article> : <>
          <div className="sec-head"><div><h1>Слово на сегодня<span className="dot">.</span></h1>
            <p>Архив ежедневных библейских размышлений.</p></div>
            <Link className="textlink" href="/#daily-word">← На главную</Link>
          </div>
          <WordGrid words={publishedWords(size, (page - 1) * size)} />
          <nav aria-label="Страницы архива" style={{ display: "flex", gap: 18, marginTop: 24 }}>
            {page > 1 && <Link href={"/word?page=" + (page - 1)}>← Новее</Link>}
            <span>Страница {page} из {pages}</span>
            {page < pages && <Link href={"/word?page=" + (page + 1)}>Ранее →</Link>}
          </nav>
        </>}
      </div></section>
    </main>
    <Footer /><MainScript />
  </>
}
