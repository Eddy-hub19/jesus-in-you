"use client"

import { useState } from "react"
import { saveQuizzes } from "@/app/admin/actions"
import type { Q, Quiz } from "@/lib/quizzes"

type QQ = Q & { k: number }
type Z = Omit<Quiz, "questions"> & { questions: QQ[] }
let seq = 0
const toZ = (z: Quiz): Z => ({ ...z, questions: z.questions.map((q) => ({ ...q, k: ++seq })) })
const blankQ = (): QQ => ({ k: ++seq, q: "", o: ["", ""], a: 0 })

export function QuizzesEditor({ initial }: { initial: Quiz[] }) {
  const [list, setList] = useState<Z[]>(() => initial.map(toZ))
  const [sel, setSel] = useState<number | null>(null)
  const [open, setOpen] = useState<number>(0) // раскрытый вопрос
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const setZ = (i: number, patch: Partial<Z>) => setList((a) => a.map((z, x) => (x === i ? { ...z, ...patch } : z)))
  const setQ = (zi: number, qi: number, patch: Partial<QQ>) => setList((a) => a.map((z, x) => (x === zi ? { ...z, questions: z.questions.map((q, y) => (y === qi ? { ...q, ...patch } : q)) } : z)))
  const qs = (zi: number, fn: (q: QQ[]) => QQ[]) => setList((a) => a.map((z, x) => (x === zi ? { ...z, questions: fn(z.questions) } : z)))
  const swap = <T,>(arr: T[], i: number, d: number) => { const n = [...arr]; const j = i + d; if (j < 0 || j >= n.length) return arr; [n[i], n[j]] = [n[j], n[i]]; return n }

  async function save() {
    setBusy(true)
    setMsg(null)
    try {
      const r = await saveQuizzes(list.map((z) => ({ ...z, questions: z.questions.map(({ k, ...q }) => q) })))
      if (r.quizzes) setList(r.quizzes.map(toZ))
      setMsg({ ok: !!r.ok, t: r.msg ?? "" })
    } catch {
      setMsg({ ok: false, t: "Ошибка сети. Попробуйте ещё раз." })
    } finally {
      setBusy(false)
    }
  }

  const z = sel !== null ? list[sel] : null

  return (
    <form className="adm-form" onSubmit={(e) => { e.preventDefault(); save() }}>
      {z === null || sel === null ? (
        <section className="adm-sec">
          <h2>Викторины</h2>
          <p className="adm-hint">Посетитель играет в случайную викторину; пройдя одну, получает другую, ещё не пройденную. Нажми на викторину, чтобы менять вопросы и ответы. Не забудь «Сохранить» внизу.</p>
          <ul className="adm-list">
            {list.map((x, i) => (
              <li className="adm-row" key={i}>
                <div className="adm-row__main" role="button" tabIndex={0} style={{ cursor: "pointer" }} onClick={() => { setSel(i); setOpen(0) }} onKeyDown={(e) => { if (e.key === "Enter") { setSel(i); setOpen(0) } }}>
                  <b>{x.title || "Без названия"}</b>
                  <small>{x.questions.length} вопросов</small>
                </div>
                <div className="adm-row__act">
                  <button type="button" onClick={() => { setSel(i); setOpen(0) }}>Изменить</button>
                </div>
              </li>
            ))}
          </ul>
          {list.length < 20 && (
            <button type="button" className="btn btn--outline" onClick={() => { setList((a) => [...a, { id: "", title: "", questions: [blankQ()] }]); setSel(list.length); setOpen(0) }}>+ Новая викторина</button>
          )}
        </section>
      ) : (
        <section className="adm-sec">
          <div className="adm-edit-head">
            <button type="button" className="textlink" onClick={() => setSel(null)}>← Все викторины</button>
            <button type="button" className="textlink adm-danger" onClick={() => { if (confirm("Удалить викторину целиком?")) { setList((a) => a.filter((_, x) => x !== sel)); setSel(null) } }}>Удалить викторину</button>
          </div>
          <h2>{z.title || "Новая викторина"}</h2>
          <label>Название <small>например «Вера»; показывается игроку</small>
            <input value={z.title} onChange={(e) => setZ(sel, { title: e.target.value })} maxLength={80} required />
          </label>
          <label>Вступление <small>необязательно, одна-две фразы перед началом</small>
            <textarea value={z.intro ?? ""} onChange={(e) => setZ(sel, { intro: e.target.value })} rows={2} maxLength={300} />
          </label>

          <div className="adm-qs">
            <p className="adm-hint">Вопросов: {z.questions.length}. Отметь кружком верный ответ. Если ответов два («Верно / Неверно»), включи «Не перемешивать».</p>
            {z.questions.map((q, qi) => (
              <div className={`adm-q${open === qi ? " is-open" : ""}`} key={q.k}>
                <button type="button" className="adm-q__h" aria-expanded={open === qi} onClick={() => setOpen(open === qi ? -1 : qi)}>
                  <span className="adm-q__n">{qi + 1}</span>
                  <span className="adm-q__t">{q.q.trim() || "Новый вопрос"}</span>
                  <span aria-hidden="true">{open === qi ? "▾" : "▸"}</span>
                </button>
                {open === qi && (
                  <div className="adm-q__b">
                    <label>Тип вопроса <small>необязательно: «Закончи цитату», «Где написано?»…</small>
                      <input value={q.kind ?? ""} onChange={(e) => setQ(sel, qi, { kind: e.target.value })} maxLength={40} />
                    </label>
                    <label>Вопрос
                      <textarea value={q.q} onChange={(e) => setQ(sel, qi, { q: e.target.value })} rows={2} maxLength={400} />
                    </label>
                    <div className="adm-field">
                      <span className="adm-field__t">Ответы (кружок = верный)</span>
                      {q.o.map((o, oi) => (
                        <div className="adm-opt" key={oi}>
                          <input type="radio" name={`ok-${q.k}`} checked={q.a === oi} onChange={() => setQ(sel, qi, { a: oi })} aria-label={`Ответ ${oi + 1} верный`} />
                          <input value={o} placeholder={`Ответ ${oi + 1}`} maxLength={200} onChange={(e) => setQ(sel, qi, { o: q.o.map((x, y) => (y === oi ? e.target.value : x)) })} />
                          <button type="button" className="adm-opt__x" disabled={q.o.length <= 2} aria-label="Убрать ответ" onClick={() => setQ(sel, qi, { o: q.o.filter((_, y) => y !== oi), a: q.a === oi ? 0 : q.a > oi ? q.a - 1 : q.a })}>✕</button>
                        </div>
                      ))}
                      {q.o.length < 6 && <button type="button" className="btn btn--outline" style={{ alignSelf: "flex-start" }} onClick={() => setQ(sel, qi, { o: [...q.o, ""] })}>+ Ответ</button>}
                    </div>
                    <label className="adm-check">
                      <input type="checkbox" checked={!!q.fixed} onChange={(e) => setQ(sel, qi, { fixed: e.target.checked })} /> Не перемешивать ответы
                    </label>
                    <label>Пояснение после ответа <small>например, стих: «Ин. 3:16 …»</small>
                      <textarea value={q.why ?? ""} onChange={(e) => setQ(sel, qi, { why: e.target.value })} rows={2} maxLength={600} />
                    </label>
                    <div className="adm-q__act">
                      <button type="button" disabled={qi === 0} onClick={() => { qs(sel, (a) => swap(a, qi, -1)); setOpen(qi - 1) }}>↑ Выше</button>
                      <button type="button" disabled={qi === z.questions.length - 1} onClick={() => { qs(sel, (a) => swap(a, qi, 1)); setOpen(qi + 1) }}>↓ Ниже</button>
                      <button type="button" onClick={() => { qs(sel, (a) => [...a.slice(0, qi + 1), { ...a[qi], k: ++seq, o: [...a[qi].o] }, ...a.slice(qi + 1)]); setOpen(qi + 1) }}>Дублировать</button>
                      <button type="button" className="danger" disabled={z.questions.length <= 1} onClick={() => { if (confirm("Удалить вопрос?")) { qs(sel, (a) => a.filter((_, y) => y !== qi)); setOpen(-1) } }}>Удалить</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <button type="button" className="btn btn--outline" style={{ alignSelf: "flex-start" }} disabled={z.questions.length >= 60} onClick={() => { qs(sel, (a) => [...a, blankQ()]); setOpen(z.questions.length) }}>+ Добавить вопрос</button>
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
