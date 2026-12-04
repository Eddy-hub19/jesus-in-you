"use client"

import { Fragment, useState } from "react"
import { saveCards } from "@/app/admin/actions"
import { BlocksEditor, nk, uploadFresh, type EB } from "@/components/BlocksEditor"
import CardArt, { ARTS } from "@/components/CardArt"
import type { Card } from "@/lib/cards"

const LINKS = [["#story", "История покаяния"], ["#ministry", "Служение"], ["#blog", "Блог"], ["/blog", "Все статьи"], ["#support", "Поддержать"], ["#about", "Обо мне"]]

type Img = Extract<EB, { t: "img" }>
type C = { title: string; text: string; link: string; art: string; artImg?: Img; slug?: string; content: EB[] }
const has = (c: C) => c.content.some((b) => b.t === "img" || b.v.trim())
const toC = (c: Card): C => ({
  title: c.title, text: c.text, art: c.art, slug: c.slug,
  artImg: c.artImg ? { k: nk(), t: "img", ...c.artImg } : undefined,
  link: c.content?.length ? "" : c.link,
  content: (c.content ?? []).map((b) => ({ k: nk(), ...b }) as EB),
})

export function CardsEditor({ initial }: { initial: Card[] }) {
  const [cards, setCards] = useState<C[]>(() => initial.map(toC))
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [sel, setSel] = useState<number | null>(null)
  const set = (i: number, patch: Partial<C>) => setCards((a) => a.map((c, x) => (x === i ? { ...c, ...patch } : c)))
  const move = (i: number, d: number) => setCards((a) => { const n = [...a]; const j = i + d; if (j < 0 || j >= n.length) return a; [n[i], n[j]] = [n[j], n[i]]; return n })
  const artSrc = (c: C) => (c.art === "custom" ? (c.artImg?.preview ?? c.artImg?.url) : undefined)
  const err = (t: string) => setMsg({ ok: false, t })

  async function save() {
    setBusy(true)
    setMsg(null)
    try {
      const bad = cards.find((c) => c.art === "custom" && !c.artImg)
      if (bad) return err(`У блока «${bad.title || "без названия"}» выбрана своя картинка, но файл не выбран.`)
      const e = await uploadFresh([...cards.flatMap((c) => c.content), ...cards.flatMap((c) => (c.art === "custom" && c.artImg ? [c.artImg] : []))])
      if (e) return err(e)
      const r = await saveCards(
        cards.map((c) => ({
          title: c.title, text: c.text, link: c.link, art: c.art, slug: c.slug, artPath: c.art === "custom" ? c.artImg?.path : undefined,
          content: c.content.map((b) => (b.t === "text" ? { t: "text" as const, v: b.v } : { t: "img" as const, path: b.path! })),
        })),
      )
      if (r.cards) setCards(r.cards.map(toC))
      setMsg({ ok: !!r.ok, t: r.msg ?? "" })
    } catch {
      err("Ошибка сети. Попробуйте ещё раз.")
    } finally {
      setBusy(false)
    }
  }

  const arrow = (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
  )
  // Карточка в точности как на сайте
  const preview = (c: C, i: number | null, extra?: React.ReactNode) => (
    <article
      className="card"
      {...(i !== null ? { role: "button", tabIndex: 0, "aria-label": `Открыть блок «${c.title || "без названия"}»`, onClick: () => setSel(i), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(i) } } } : {})}
    >
      <CardArt kind={c.art} img={artSrc(c)} />
      <h3>{c.title || "Без названия"}</h3>
      <p>{c.text}</p>
      <span className="go" aria-hidden="true">{arrow}</span>
      {extra}
    </article>
  )

  const c = sel !== null ? cards[sel] : null

  return (
    <form className="adm-form" onSubmit={(e) => { e.preventDefault(); save() }}>
      {c === null || sel === null ? (
        <section className="adm-sec">
          <h2>Блоки под главным экраном</h2>
          <p className="adm-hint">Так блоки выглядят на сайте. Нажми на блок, чтобы изменить его. Стрелки ← → в углу меняют порядок. Если у блока есть «Страница блока», карточка ведёт на неё. Не забудь нажать «Сохранить» внизу.</p>
          <div className="cards__grid adm-cards">
            {cards.map((x, i) => (
              <Fragment key={i}>
              {preview(x, i, (
                <span className="card__ord" onClick={(e) => e.stopPropagation()}>
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Сдвинуть раньше">←</button>
                  <button type="button" disabled={i === cards.length - 1} onClick={() => move(i, 1)} aria-label="Сдвинуть позже">→</button>
                </span>
              ))}
              </Fragment>
            ))}
            {cards.length < 12 && (
              <button type="button" className="card card--add" onClick={() => { setCards((a) => [...a, { title: "", text: "", link: "", art: "spark", content: [] }]); setSel(cards.length) }}>
                + Добавить блок
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="adm-sec">
          <div className="adm-edit-head">
            <button type="button" className="textlink" onClick={() => setSel(null)}>← Все блоки</button>
            <button type="button" className="textlink adm-danger" onClick={() => { if (confirm("Удалить этот блок вместе со страницей?")) { setCards((a) => a.filter((_, x) => x !== sel)); setSel(null) } }}>Удалить блок</button>
          </div>
          <h2>Блок {sel + 1}</h2>
          <div className="adm-prev">{preview(c, null)}</div>
          <label>Название<input value={c.title} onChange={(e) => set(sel, { title: e.target.value })} maxLength={80} required /></label>
          <label>Описание на карточке<textarea value={c.text} onChange={(e) => set(sel, { text: e.target.value })} rows={2} maxLength={300} /></label>
          <div className="adm-field">
            <span className="adm-field__t">Иллюстрация</span>
            <div className="adm-art-grid" role="group" aria-label="Иллюстрация">
              {ARTS.map((a) => (
                <button key={a.kind} type="button" className="adm-pick" aria-pressed={c.art === a.kind} onClick={() => set(sel, { art: a.kind })}>
                  <CardArt kind={a.kind} />
                  <span>{a.label}</span>
                </button>
              ))}
              <button type="button" className="adm-pick adm-pick--own" aria-pressed={c.art === "custom"} onClick={() => set(sel, { art: "custom" })}>
                {c.art === "custom" && artSrc(c) ? <div className="card__art"><img className="ok" src={artSrc(c)} alt="" /></div> : <b aria-hidden="true">+</b>}
                <span>Своя картинка</span>
              </button>
            </div>
            {c.art === "custom" && (
              <label className="btn btn--outline" style={{ cursor: "pointer", alignSelf: "flex-start" }}>
                {c.artImg ? "Заменить картинку" : "Выбрать картинку"}
                <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ""
                  if (!f) return
                  if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return err("Допустимы только jpeg, png и webp.")
                  if (f.size > 5 * 1024 * 1024) return err("Картинка больше 5 МБ.")
                  set(sel, { artImg: { k: nk(), t: "img", file: f, preview: URL.createObjectURL(f) } })
                }} />
              </label>
            )}
          </div>
          <fieldset className="adm-sub">
            <legend>Страница блока</legend>
            <small>{has(c) ? (c.slug ? `Адрес: /b/${c.slug}` : "Адрес появится после сохранения (по названию).") : "Пусто: страницы нет, карточка ведёт по ссылке ниже. Добавь текст или фото, и у блока появится своя страница. В тексте работают заголовки, списки, цитаты и ссылки (панель над полем)."}</small>
            <BlocksEditor blocks={c.content} onChange={(content) => set(sel, { content })} onError={err} />
          </fieldset>
          {!has(c) && (
            <div className="adm-field">
              <label>Ссылка <small>куда ведёт карточка: выбери ниже или впиши #якорь, /путь, https://…</small>
                <input value={c.link} onChange={(e) => set(sel, { link: e.target.value })} required />
              </label>
              <div className="adm-chips">
                {LINKS.map(([v, l]) => <button key={v} type="button" className="adm-chip" aria-pressed={c.link === v} onClick={() => set(sel, { link: v })}>{l}</button>)}
              </div>
            </div>
          )}
          <button type="button" className="btn btn--outline" onClick={() => setSel(null)}>Готово, к списку блоков</button>
        </section>
      )}
      <div className="adm__bar">
        <button className="btn btn--accent" disabled={busy}>{busy ? "Сохраняю…" : "Сохранить"}</button>
        {msg && <span className={msg.ok ? "adm__msg" : "adm__msg adm__msg--err"} role="status">{msg.t}</span>}
      </div>
    </form>
  )
}
