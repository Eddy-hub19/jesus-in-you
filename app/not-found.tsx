import type { Metadata } from "next"
import { Footer, Header, MainScript, Sprite } from "@/components/Chrome"

export const metadata: Metadata = { title: "Страница не найдена", robots: { index: false, follow: true } }

export default function NotFound() {
  return <><Sprite/><Header base="/"/><main><section className="about"><div className="container">
    <article className="story__card story__card--sage" style={{ position: "relative", overflow: "hidden", maxWidth: 850, margin: "clamp(28px,8vw,90px) auto", padding: "clamp(24px,6vw,56px)", background: "linear-gradient(135deg,#e7f1e7,#e9f1fb 58%,#f2eafb)" }}>
      <p className="label">Христос в тебе · Путеводитель</p>
      <span aria-hidden="true" style={{ position: "absolute", right: "7%", top: "6%", fontSize: "clamp(54px,12vw,110px)", opacity: .14, color: "#456d5b" }}>✝</span>
      <p style={{ fontSize: "clamp(3rem,12vw,7rem)", lineHeight: 1, fontWeight: 800, margin: "16px 0", letterSpacing: "-.07em" }}>404<span className="dot">.</span></p>
      <h1 style={{ fontSize: "clamp(1.7rem,4vw,2.7rem)" }}>Похоже, эта страница затерялась</h1>
      <p style={{ maxWidth: 580, lineHeight: 1.7 }}>Адрес мог измениться или ссылка оказалась неверной. Давай найдём нужное место вместе.</p>
      <nav className="chips" aria-label="Что можно сделать" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 22 }}>
        <a className="btn btn--dark" href="/">На главную →</a>
        <a className="chip chip--sky" href="/search">Поиск по сайту</a>
        <a className="chip chip--sage" href="/topics">Карта тем</a>
        <a className="chip chip--plum" href="/contact">Связаться</a>
      </nav>
    </article>
  </div></section></main><Footer base="/"/><MainScript/></>
}
