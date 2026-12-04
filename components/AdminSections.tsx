"use client"

import { useState } from "react"
import { saveSections } from "@/app/admin/actions"
import { RichEditor } from "@/components/RichEditor"
import { MAX_SECTIONS, PLACES, SEC_THEMES, type Place, type Section } from "@/lib/story-types"

const placeLabel = (p?: Place) => PLACES.find(([k]) => k === (p ?? "about"))?.[1] ?? ""

export function SectionsEditor({ initial }: { initial: Section[] }) {
  const [list, setList] = useState<Section[]>(initial)
  const [sel, setSel] = useState<number | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (i: number, patch: Partial<Section>) => setList((a) => a.map((s, x) => (x === i ? { ...s, ...patch } : s)))

  async function save() {
    setBusy(true)
    setMsg(null)
    try {
      const r = await saveSections(list)
      if (r.sections) setList(r.sections)
      setMsg({ ok: !!r.ok, t: r.msg ?? "" })
    } catch {
      setMsg({ ok: false, t: "Ошибка сети. Попробуйте ещё раз." })
    } finally {
      setBusy(false)
    }
  }

  const s = sel !== null ? list[sel] : null

  return (
    <form className="adm-form" onSubmit={(e) => { e.preventDefault(); save() }}>
      {s === null || sel === null ? (
        <section className="adm-sec">
          <h2>Свои секции на главной</h2>
          <p className="adm-hint">Секции с заголовком и текстом, как «Обо мне». Можно до {MAX_SECTIONS}. Для каждой выбираешь место на странице. Нажми на секцию, чтобы изменить. Не забудь «Сохранить» внизу.</p>
          <ul className="adm-list">
            {list.map((x, i) => (
              <li className="adm-row" key={i}>
                <div className="adm-row__main" role="button" tabIndex={0} style={{ cursor: "pointer" }} onClick={() => setSel(i)} onKeyDown={(e) => { if (e.key === "Enter") setSel(i) }}>
                  <b>{x.title || "Без названия"}</b>
                  <small>{placeLabel(x.place)} · {x.body.length} знаков</small>
                </div>
                <div className="adm-row__act">
                  <button type="button" onClick={() => setSel(i)}>Изменить</button>
                </div>
              </li>
            ))}
          </ul>
          {list.length < MAX_SECTIONS && (
            <button type="button" className="btn btn--outline" onClick={() => { setList((a) => [...a, { title: "", body: "", place: "about", theme: "plain" }]); setSel(list.length) }}>+ Добавить секцию</button>
          )}
        </section>
      ) : (
        <section className="adm-sec">
          <div className="adm-edit-head">
            <button type="button" className="textlink" onClick={() => setSel(null)}>← Все секции</button>
            <button type="button" className="textlink adm-danger" onClick={() => { if (confirm("Удалить эту секцию?")) { setList((a) => a.filter((_, x) => x !== sel)); setSel(null) } }}>Удалить секцию</button>
          </div>
          <h2>Секция {sel + 1}</h2>
          <div className="adm-field">
            <span className="adm-field__t">Где на странице <small>секция встанет в выбранное место главной</small></span>
            <div className="adm-chips" role="group" aria-label="Место на странице">
              {PLACES.map(([k, l]) => <button key={k} type="button" className="adm-chip" aria-pressed={(s.place ?? "about") === k} onClick={() => set(sel, { place: k })}>{l}</button>)}
            </div>
          </div>
          <div className="adm-field">
            <span className="adm-field__t">Цвет секции</span>
            <div className="adm-chips" role="group" aria-label="Цвет секции">
              {SEC_THEMES.map(([k, l, g]) => (
                <button key={k} type="button" className="adm-chip" aria-pressed={(s.theme ?? "plain") === k} onClick={() => set(sel, { theme: k })}>
                  <i className="adm-sw" style={{ background: g }} aria-hidden="true" />{l}
                </button>
              ))}
            </div>
          </div>
          <label>Заголовок
            <input value={s.title} onChange={(e) => set(sel, { title: e.target.value })} maxLength={120} required />
          </label>
          <div className="adm-field">
            <span className="adm-field__t">Текст</span>
            <RichEditor value={s.body} onChange={(body) => set(sel, { body })} />
          </div>
          <button type="button" className="btn btn--outline" onClick={() => setSel(null)}>Готово, к списку</button>
        </section>
      )}
      <div className="adm__bar">
        <button className="btn btn--accent" disabled={busy}>{busy ? "Сохраняю…" : "Сохранить"}</button>
        {msg && <span className={msg.ok ? "adm__msg" : "adm__msg adm__msg--err"} role="status">{msg.t}</span>}
      </div>
    </form>
  )
}
