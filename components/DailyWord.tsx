import Link from "next/link"
import { displayWordDate, publishedWords, type DailyWord } from "@/lib/daily-word"

export function WordCard({ word }: { word: DailyWord }) {
  return (
    <article className="story__card" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 12 }}>
      <time dateTime={word.date}>{displayWordDate(word.date)}</time>
      <h3>{word.title}</h3>
      <blockquote style={{ margin: 0 }}>«{word.verse}»</blockquote>
      <b>{word.reference}</b>
      <p>{word.explanation}</p>
      <Link className="textlink" style={{ marginTop: "auto" }} href={"/word/" + word.date}>Размышление и молитва →</Link>
    </article>
  )
}

export function WordGrid({ words }: { words: DailyWord[] }) {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: 16 }}>
    {words.map(word => <WordCard key={word.date} word={word} />)}
  </div>
}

export default function DailyWordHome() {
  const words = publishedWords(3)
  return <section className="blog" id="daily-word" aria-labelledby="daily-word-title">
    <div className="container">
      <div className="sec-head">
        <div><h2 id="daily-word-title">Слово на сегодня<span className="dot">.</span></h2>
          <p>Ежедневный стих, размышление, вопросы и молитва.</p></div>
        <Link className="textlink" href="/word">Все размышления →</Link>
      </div>
      <WordGrid words={words} />
    </div>
  </section>
}
