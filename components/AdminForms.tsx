"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { login, save, type State } from "@/app/admin/actions"
import { MinistryPhotos, type PhotosApi } from "@/components/AdminMinistry"
import { RichEditor } from "@/components/RichEditor"
import type { Photo } from "@/lib/cards"
import type { Field } from "@/lib/texts"

export function LoginForm() {
  const [s, action, pending] = useActionState<State, FormData>(login, null)
  return (
    <form action={action} className="adm">
      <h1>Вход</h1>
      <label>
        Логин
        <input type="text" name="username" required autoFocus autoComplete="username" autoCapitalize="none" spellCheck={false} />
      </label>
      <label>
        Пароль
        <input type="password" name="password" required autoComplete="current-password" />
      </label>
      <button className="btn btn--dark" disabled={pending}>{pending ? "Проверяю…" : "Войти"}</button>
      {s?.msg && <p className="adm__msg adm__msg--err" role="alert">{s.msg}</p>}
    </form>
  )
}

const INFO: Record<string, [string, string]> = {
  "Главный экран": ["Подзаголовок и две плавающие карточки у иллюстрации", "/"],
  "Обо мне": ["Блок «Обо мне»; пока пусто, он скрыт на сайте", "/#about"],
  "Служение": ["Заголовок, текст и фото блока «Служение»", "/#ministry"],
  "Плашка чатов": ["Тёмная плашка «Заходите в чат» (на телефоне скрыта)", "/"],
  "Поддержать": ["Описание и реквизиты; каждая строка реквизитов — отдельная карточка", "/#support"],
}
const excerpt = (v: string) => { const t = v.replace(/\s+/g, " ").trim(); return t.length > 90 ? t.slice(0, 90) + "…" : t }

export function TextsForm({ fields, values, photos }: { fields: Field[]; values: Record<string, string>; photos: Photo[] }) {
  const photosApi = useRef<PhotosApi>(null)
  const [photosDirty, setPhotosDirty] = useState(false)
  // сначала сохраняем фото «Служения» (если менялись), затем тексты
  const [s, action, pending] = useActionState<State, FormData>(async (prev, fd) => {
    const r = await photosApi.current?.save()
    if (r && !r.ok) return { msg: r.msg ?? "Не удалось сохранить фото." }
    return save(prev, fd)
  }, null)
  const groups = [...new Set(fields.map((f) => f.group))]
  const [vals, setVals] = useState<Record<string, string>>(values)
  const [base, setBase] = useState<Record<string, string>>(values) // последнее сохранённое
  const [open, setOpen] = useState<string | null>(null)
  const set = (k: string, v: string) => setVals((a) => ({ ...a, [k]: v }))

  const dirty = (keys: string[]) => keys.filter((k) => vals[k] !== base[k]).length
  const total = dirty(fields.map((f) => f.key)) + (photosDirty ? 1 : 0)
  // после успешного сохранения текущее состояние становится «сохранённым»
  useEffect(() => { if (s?.ok) setBase(vals) }, [s]) // eslint-disable-line react-hooks/exhaustive-deps
  // предупреждение при уходе со страницы с несохранёнными правками
  useEffect(() => {
    if (!total) return
    const h = (e: BeforeUnloadEvent) => { e.preventDefault() }
    addEventListener("beforeunload", h)
    return () => removeEventListener("beforeunload", h)
  }, [total])

  const input = (f: Field) =>
    f.rich ? (
      <div className="adm-field" key={f.key}>
        <span className="adm-field__t">{f.label}</span>
        <RichEditor value={vals[f.key] ?? ""} onChange={(v) => set(f.key, v)} rows={10} />
        {f.hint && <small>{f.hint}</small>}
      </div>
    ) : (
      <label key={f.key}>
        {f.label}
        {f.long ? (
          <textarea value={vals[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} rows={f.rows ?? 4} />
        ) : (
          <input value={vals[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} />
        )}
        {f.hint && <small>{f.hint}</small>}
      </label>
    )

  const gf = open ? fields.filter((f) => f.group === open) : []
  const subs = [...new Set(gf.filter((f) => f.sub).map((f) => f.sub!))]

  return (
    <form action={action} className="adm-form">
      {/* значения всех полей уходят на сервер, даже если раздел закрыт */}
      {fields.map((f) => <input key={f.key} type="hidden" name={f.key} value={vals[f.key] ?? ""} />)}

      {open === null ? (
        <section className="adm-sec">
          <h2>Тексты сайта</h2>
          <p className="adm-hint">Выбери раздел, чтобы изменить его тексты. Изменения применяются кнопкой «Сохранить» внизу.</p>
          <ul className="adm-list">
            {groups.map((g) => {
              const keys = fields.filter((f) => f.group === g).map((f) => f.key)
              const n = dirty(keys) + (g === "Служение" && photosDirty ? 1 : 0)
              const first = fields.find((f) => f.group === g && (vals[f.key] ?? "").trim())
              return (
                <li className="adm-row" key={g}>
                  <div className="adm-row__main" role="button" tabIndex={0} style={{ cursor: "pointer" }} onClick={() => setOpen(g)} onKeyDown={(e) => { if (e.key === "Enter") setOpen(g) }}>
                    <b>{g}{n > 0 && <span className="adm-dirty" title="Есть несохранённые изменения"> ●</span>}</b>
                    <small>{INFO[g]?.[0]}</small>
                    {first && <small className="adm-row__ex">{excerpt(vals[first.key])}</small>}
                  </div>
                  <div className="adm-row__act">
                    <button type="button" onClick={() => setOpen(g)}>Изменить</button>
                    <a href={INFO[g]?.[1] ?? "/"} target="_blank" rel="noopener noreferrer">На сайте ↗</a>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ) : (
        <section className="adm-sec">
          <div className="adm-edit-head">
            <button type="button" className="textlink" onClick={() => setOpen(null)}>← Все разделы</button>
            <a className="textlink" href={INFO[open]?.[1] ?? "/"} target="_blank" rel="noopener noreferrer">Посмотреть на сайте ↗</a>
          </div>
          <h2>{open}</h2>
          {INFO[open] && <p className="adm-hint">{INFO[open][0]}</p>}
          {gf.filter((f) => !f.sub).map(input)}
          {subs.length > 0 && (
            <div className={"adm-subs adm-subs--" + subs.length}>
              {subs.map((sub) => (
                <fieldset key={sub} className="adm-sub">
                  <legend>{sub}</legend>
                  {gf.filter((f) => f.sub === sub).map(input)}
                </fieldset>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="adm-sec" hidden={open !== "Служение"}>
        <MinistryPhotos initial={photos} onDirty={setPhotosDirty} ref={photosApi} />
      </section>

      <div className="adm__bar">
        <button className="btn btn--accent" disabled={pending}>{pending ? "Сохраняю…" : "Сохранить"}</button>
        {s && !s.ok && s.msg && <span className="adm__msg adm__msg--err" role="status">{s.msg}</span>}
        {total > 0 ? <span className="adm__msg adm__msg--warn">Есть несохранённые изменения: {total}</span> : s?.ok ? <span className="adm__msg" role="status">{s.msg}</span> : null}
      </div>
    </form>
  )
}
