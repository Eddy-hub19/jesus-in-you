"use client"

import { useState } from "react"

const routes = [
  { id: "story", title: "Хочу узнать историю Даниила", text: "О пути веры, личных свидетельствах и служении.", href: "/about", color: "#e8f2fb", label: "Открыть историю" },
  { id: "prayer", title: "Мне нужна молитва", text: "Можно обратиться лично и рассказать только то, чем комфортно поделиться.", href: "/contact", color: "#e8f2e7", label: "Найти поддержку" },
  { id: "materials", title: "Ищу проповедь, книгу или статью", text: "Подборки материалов о вере, жизни и служении.", href: "/guide", color: "#f0eafa", label: "Найти материал" },
  { id: "invite", title: "Хочу пригласить на встречу", text: "Обсудить город, общину, формат и возможную дату.", href: "/invite", color: "#fff0e7", label: "О приглашении" },
]

export default function VisitorRoutes() {
  const [selected, setSelected] = useState<string | null>(null)
  const active = routes.find(route => route.id === selected)
  return <section aria-labelledby="visitor-routes-title" style={{ padding: "28px 0" }}>
    <div className="container">
      <div className="sec-head"><div><p className="label">Быстрый путь</p><h2 id="visitor-routes-title">С чего начать?</h2><p>Выбери, что тебе сейчас ближе — и я подскажу нужный раздел.</p></div></div>
      <div role="group" aria-label="Выберите, что хотите найти" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,230px),1fr))", gap: 12 }}>
        {routes.map(route => <button key={route.id} type="button" aria-pressed={selected === route.id} onClick={() => setSelected(route.id)} style={{ textAlign: "left", cursor: "pointer", border: selected === route.id ? "2px solid #597c69" : "1px solid #dfd5c7", borderRadius: 18, padding: 18, background: route.color, color: "#27231f", font: "inherit" }}><strong style={{ display: "block", marginBottom: 8 }}>{route.title}</strong><span style={{ display: "block", lineHeight: 1.55 }}>{route.text}</span></button>)}
      </div>
      {active && <p role="status" style={{ marginTop: 16 }}><a className="btn btn--dark" href={active.href}>{active.label} →</a></p>}
    </div>
  </section>
}
