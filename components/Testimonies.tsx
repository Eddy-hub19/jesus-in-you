"use client"

import { useActionState, useRef, useState, type CSSProperties } from "react"
import { askTestimony, type AskState } from "@/app/ask/actions"

type Testimony = { id: number; text: string; name: string; note: string | null }
const field: CSSProperties = { font: "inherit", width: "100%", padding: 12, border: "1px solid #d9cbb9", borderRadius: 12, background: "#fff", color: "#332b27", boxSizing: "border-box" }

export default function Testimonies({ testimonies, formOnly=false }: { testimonies: Testimony[];formOnly?:boolean }) {
  const [state, send, pending] = useActionState<AskState, FormData>(askTestimony, null)
  const [expanded, setExpanded] = useState(false)
  const formDetails = useRef<HTMLDetailsElement>(null)
  const visible = expanded ? testimonies : testimonies.slice(0, 6)
  return <section id="testimonies" className="testimonies" aria-labelledby="testimonies-title" style={{ padding: "32px 0", scrollMarginTop: 100 }}>
    <div className="container">
      <div style={{ background: "#fff", border: "1px solid #e8dfd3", borderRadius: 22, padding: "clamp(18px, 4vw, 32px)", color: "#332b27" }}>
        <h2 id="testimonies-title">{formOnly?"Поделиться свидетельством":"Свидетельства о Божьей благости"}<span className="dot">.</span></h2>
        <p>Поделись тем, как Господь действовал в твоей жизни: ответом на молитву, исцелением или переменой сердца.</p>
        <a className="chip chip--coral" href="#share-testimony" onClick={() => { if (formDetails.current) formDetails.current.open = true }}>Поделиться свидетельством ↓</a>
        {!formOnly&&<a className="chip chip--sky" href="/community-testimonies" style={{ marginLeft: 8 }}>Все свидетельства сообщества →</a>}
        {!formOnly&&<><div style={{ display: "grid", gap: 12, marginTop: 20 }}>
          {visible.map(t => <article key={t.id} style={{ border: "1px solid #e8dfd3", borderRadius: 14, padding: 16, background: "#fffaf3" }}>
            <strong>{t.name}</strong>
            <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.65 }}>{t.text}</p>
            {t.note && <p style={{ fontSize: 14 }}>Комментарий администратора: {t.note}</p>}
          </article>)}
        </div>
        {!testimonies.length && <p>Пока нет опубликованных свидетельств. Ты можешь поделиться первым.</p>}
        {testimonies.length > 6 && <button type="button" className="chip chip--sky" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} style={{ marginTop: 14 }}>
          {expanded ? "Свернуть" : `Показать все свидетельства (${testimonies.length})`}
        </button>}</>}
        <details open={formOnly||undefined} ref={formDetails} id="share-testimony" style={{ marginTop: 24, scrollMarginTop: 100 }}>
          <summary className="chip chip--sage" style={{ cursor: "pointer", width: "fit-content" }}>Написать свидетельство</summary>
          <form action={send} style={{ display: "grid", gap: 12, marginTop: 16 }}>
            <label>Твоё свидетельство<textarea style={{ ...field, minHeight: 140, resize: "vertical" }} name="question" minLength={10} maxLength={970} required /></label>
            <label>Имя (необязательно)<input style={field} name="name" maxLength={60} /></label>
            <label><input type="checkbox" name="show_name" /> Разрешаю показать моё имя рядом со свидетельством</label>
            <p style={{ fontSize: 13, margin: 0 }}>Не указывай контакты, диагнозы или чужую личную информацию. Свидетельство будет опубликовано после проверки администратором.</p>
            <label><input type="checkbox" name="publish_consent" required /> Согласен на публичное размещение моего свидетельства после проверки</label>
            <div style={{ display: "none" }} aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            <button type="submit" className="chip chip--coral" disabled={pending}>{pending ? "Отправляем…" : "Отправить свидетельство"}</button>
            {state?.ok && <p role="status">Спасибо! Свидетельство отправлено на проверку.</p>}
            {state?.msg && <p role="alert">{state.msg}</p>}
          </form>
        </details>
      </div>
    </div>
  </section>
}
