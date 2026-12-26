import type { Metadata } from "next"
import { Footer, Header, Sprite } from "@/components/Chrome"
import PersonalAlbumPreview from "@/components/PersonalPhotoAlbums"
import Story from "@/components/Story"
import ReadingHeading from "@/components/ReadingHeading"
import { getMinistryPhotos } from "@/lib/cards"
import { recentPublicSermons } from "@/lib/media-item"
import { getTexts } from "@/lib/texts"

export const revalidate = 60
export const metadata: Metadata = {
  title: "Моё служение",
  description: "Служение Даниила, материалы, молитвенная поддержка и приглашения на встречи.",
  alternates: { canonical: "/ministry" },
}

export default async function MinistryPage() {
  const [texts, photos, sermons] = await Promise.all([getTexts(), getMinistryPhotos(), recentPublicSermons()])
  return <>
    <Sprite />
    <Header base="/" />
    <main className="ministry-page">
      <div className="container">
        <nav className="chips" aria-label="Навигация по служению">
          <a className="chip chip--sky" href="/">← Главная</a>
          <a className="chip chip--plum" href="/ministry-hub">Портфолио служения →</a>
          <a className="chip chip--sage" href="#materials">Материалы</a>
          <a className="chip chip--plum" href="#contact">Связаться</a>
          <a className="chip chip--coral" href="/invite">Пригласить на служение</a>
          <a className="chip chip--sage" href="/audio-journey">Аудиоистория служения</a>
        </nav>
        <section className="ministry-page__intro">
          <ReadingHeading title={texts.ministry_title} label="Христос в тебе · Служение" back="/#ministry" backLabel="На главную"/>
          <Story text={texts.ministry_text} />
        </section>
        <PersonalAlbumPreview context="ministry"/>
        {photos && photos.length > 0 && <section aria-labelledby="gallery-title" className="ministry-page__section">
          <h2 id="gallery-title">Фотографии служения</h2>
          <div className="ministry-page__gallery">{photos.map((p, index) =>
            <a key={p.path} href={p.url} target="_blank" rel="noreferrer" aria-label={`Открыть фотографию ${index + 1}`}>
              <img src={p.url} alt={`Фотография служения ${index + 1}`} loading="lazy" />
            </a>
          )}</div>
        </section>}
        <section id="materials" className="ministry-page__section">
          <h2>Материалы служения</h2>
          <p>Проповеди, записи, статьи и книги доступны в разделах проекта.</p>
          <div className="chips ministry-page__links">
            <a className="chip chip--sage" href="/media?type=video">Видеотека</a>
            <a className="chip chip--sky" href="/media?type=audio">Аудиотека</a>
            <a className="chip chip--gold" href="/books">Книги</a>
            <a className="chip chip--coral" href="/blog">Блог</a>
          </div>
        </section>
        {sermons.length > 0 && <section className="ministry-page__section" aria-labelledby="recent-sermons">
          <h2 id="recent-sermons">Последние проповеди</h2>
          <div className="ministry-page__contacts">{sermons.map(s => <article key={s.id}>
            <p className="label">{s.kind === "video" ? "Видео" : "Аудио"}{s.scripture ? " · " + s.scripture : ""}</p>
            <h3>{s.title}</h3>
            <a className="textlink" href={"/media/item/" + s.id}>Открыть проповедь →</a>
          </article>)}</div>
          <p><a className="textlink" href="/media?category=Проповеди">Все проповеди →</a></p>
        </section>}
        <section id="contact" className="ministry-page__section">
          <h2>Связаться со мной</h2>
          <div className="ministry-page__contacts">
            <article><h3>Молитвенная поддержка</h3><p>Расскажи о своей просьбе настолько подробно, насколько тебе комфортно.</p>
              <a className="btn btn--dark" href={"https://t.me/daniilbielikov?text=" + encodeURIComponent("Здравствуйте! Хотел(а) бы попросить о молитвенной поддержке.")}>Попросить о молитве ↗</a></article>
            <article><h3>Пригласить на служение</h3><p>Напиши о городе, общине, формате встречи и предполагаемой дате.</p>
              <a className="btn btn--dark" href={"https://t.me/daniilbielikov?text=" + encodeURIComponent("Здравствуйте, Даниил! Хотим обсудить приглашение на служение.\nГород и община: \nФормат: \nДата: ")}>Обсудить приглашение ↗</a></article>
          </div>
        </section>
      </div>
    </main>
    <Footer base="/" />
  </>
}
