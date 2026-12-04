"use client"

import { useState } from "react"
import { saveStories } from "@/app/admin/actions"
import CardArt, { ARTS } from "@/components/CardArt"
import { nk, uploadFresh, type EB } from "@/components/BlocksEditor"
import { RichEditor } from "@/components/RichEditor"
import { MAX_STORIES, PLACES, THEMES, type Place, type Story } from "@/lib/story-types"

type Img = Extract<EB, { t: "img" }>
type S = Omit<Story, "artImg"> & { artImg?: Img }
const toS = (s: Story): S => ({ ...s, art: s.art || "hill", place: s.place || "cards", theme: s.theme || "peach", artImg: s.artImg ? { k: nk(), t: "img", ...s.artImg } : undefined })
const placeLabel = (p?: Place) => PLACES.find(([k]) => k === (p ?? "cards"))?.[1] ?? ""

export function StoriesEditor({ initial }: { initial: Story[] }) {
  const [list, setList] = useState<S[]>(() => initial.map(toS))
  const [sel, setSel] = useState<number | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (i: number, patch: Partial<S>) => setList((a) => a.map((s, x) => (x === i ? { ...s, ...patch } : s)))
  const err = (t: string) => setMsg({ ok: false, t })

  async function save() {
    setBusy(true)
    setMsg(null)
    try {
      const bad = list.find((s) => s.art === "custom" && !s.artImg)
      if (bad) return err(`У истории «${bad.title || "без названия"}» выбрана своя картинка, но файл не выбран.`)
      const e = await uploadFresh(list.flatMap((s) => (s.art === "custom" && s.artImg ? [s.artImg] : [])))
      if (e) return err(e)
      const r = await saveStories(list.map((s) => ({ label: s.label, title: s.title, preview: s.preview, body: s.body, art: s.art, place: s.place, theme: s.theme, artPath: s.art === "custom" ? s.artImg?.path : undefined })))
      if (r.stories) setList(r.stories.map(toS))
      setMsg({ ok: !!r.ok, t: r.msg ?? "" })
    } catch {
      err("Ошибка сети. Попробуйте ещё раз.")
    } finally {
      setBusy(false)
    }
  }

  const s = sel !== null ? list[sel] : null
  const artSrc = (x: S) => (x.art === "custom" ? (x.artImg?.preview ?? x.artImg?.url) : undefined)

  return (
    <form className="adm-form" onSubmit={(e) => { e.preventDefault(); save() }}>
      {s === null || sel === null ? (
        <section className="adm-sec">
          <h2>Большие истории на главной</h2>
          <p className="adm-hint">Секции с коротким превью и раскрывающимся длинным текстом (как «История покаяния»). Можно до {MAX_STORIES}. Для каждой выбираешь иллюстрацию и место на странице. Нажми на историю, чтобы изменить. Не забудь «Сохранить» внизу.</p>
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
          {list.length < MAX_STORIES && (
            <button type="button" className="btn btn--outline" onClick={() => { setList((a) => [...a, { label: "История", title: "", preview: "", body: "", art: "hill", place: "cards", theme: "peach" }]); setSel(list.length) }}>+ Добавить историю</button>
          )}
        </section>
      ) : (
        <section className="adm-sec">
          <div className="adm-edit-head">
            <button type="button" className="textlink" onClick={() => setSel(null)}>← Все истории</button>
            <button type="button" className="textlink adm-danger" onClick={() => { if (confirm("Удалить эту историю?")) { setList((a) => a.filter((_, x) => x !== sel)); setSel(null) } }}>Удалить историю</button>
          </div>
          <h2>История {sel + 1}</h2>

          <div className="adm-field">
            <span className="adm-field__t">Где на странице <small>история встанет в выбранное место главной</small></span>
            <div className="adm-chips" role="group" aria-label="Место на странице">
              {PLACES.map(([k, l]) => <button key={k} type="button" className="adm-chip" aria-pressed={(s.place ?? "cards") === k} onClick={() => set(sel, { place: k })}>{l}</button>)}
            </div>
          </div>

          <div className="adm-field">
            <span className="adm-field__t">Цвет секции</span>
            <div className="adm-chips" role="group" aria-label="Цвет секции">
              {THEMES.map(([k, l, g]) => (
                <button key={k} type="button" className="adm-chip" aria-pressed={(s.theme ?? "peach") === k} onClick={() => set(sel, { theme: k })}>
                  <i className="adm-sw" style={{ background: g }} aria-hidden="true" />{l}
                </button>
              ))}
            </div>
          </div>

          <div className="adm-field">
            <span className="adm-field__t">Иллюстрация</span>
            <div className="adm-art-grid" role="group" aria-label="Иллюстрация">
              <button type="button" className="adm-pick" aria-pressed={s.art === "hill"} onClick={() => set(sel, { art: "hill" })}>
                <CardArt kind="story" /><span>Холм с крестом</span>
              </button>
              {ARTS.filter((a) => a.kind !== "story").map((a) => (
                <button key={a.kind} type="button" className="adm-pick" aria-pressed={s.art === a.kind} onClick={() => set(sel, { art: a.kind })}>
                  <CardArt kind={a.kind} /><span>{a.label}</span>
                </button>
              ))}
              <button type="button" className="adm-pick adm-pick--own" aria-pressed={s.art === "custom"} onClick={() => set(sel, { art: "custom" })}>
                {s.art === "custom" && artSrc(s) ? <div className="card__art"><img className="ok" src={artSrc(s)} alt="" /></div> : <b aria-hidden="true">+</b>}
                <span>Своя картинка</span>
              </button>
            </div>
            {s.art === "custom" && (
              <label className="btn btn--outline" style={{ cursor: "pointer", alignSelf: "flex-start" }}>
                {s.artImg ? "Заменить картинку" : "Выбрать картинку"}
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

          <label>Подпись над заголовком <small>маленькими буквами, например «История покаяния»</small>
            <input value={s.label} onChange={(e) => set(sel, { label: e.target.value })} maxLength={60} />
          </label>
          <label>Заголовок
            <input value={s.title} onChange={(e) => set(sel, { title: e.target.value })} maxLength={120} required />
          </label>
          <label>Короткое превью <small>2–3 предложения, видны всегда; рядом кнопка «…» раскрывает всё</small>
            <textarea value={s.preview} onChange={(e) => set(sel, { preview: e.target.value })} rows={3} maxLength={800} />
          </label>
          <div className="adm-field">
            <span className="adm-field__t">Полный текст</span>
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
