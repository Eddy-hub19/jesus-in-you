"use client"

import { useState } from "react"
import { answerQuestion, deleteQuestion } from "@/app/admin/actions"
import type { Question } from "@/lib/questions"

const TESTIMONY_PREFIX = "[СВИДЕТЕЛЬСТВО] "
const isTestimony = (q: Question) => q.question.startsWith(TESTIMONY_PREFIX)
const when = (iso: string) => new Date(iso).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" })
const status = (q: Question) => (q.is_published ? ["Опубликован", "ok"] : q.answer ? ["Черновик", "draft"] : ["Новый", "new"])

function Item({ q, onChange, onDelete }: { q: Question; onChange: (q: Question) => void; onDelete: () => void }) {
  const testimony = isTestimony(q)
  const [question, setQ] = useState(testimony ? q.question.slice(TESTIMONY_PREFIX.length) : q.question)
  const [answer, setA] = useState(q.answer ?? "")
  const [showName, setShow] = useState(q.show_name)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const [st, cls] = status(q)

  async function save(publish: boolean) {
    setBusy(true)
    setMsg(null)
    try {
      const r = await answerQuestion({ id: q.id, question: testimony ? TESTIMONY_PREFIX + question : question, answer, showName: testimony ? q.show_name && showName : showName, publish })
      if (r.q) onChange(r.q)
      setMsg({ ok: !!r.ok, t: r.msg ?? "" })
    } catch {
      setMsg({ ok: false, t: "Ошибка сети. Попробуйте ещё раз." })
    } finally {
      setBusy(false)
    }
  }
  async function remove() {
    if (!confirm(testimony ? "Удалить свидетельство навсегда?" : "Удалить вопрос навсегда?")) return
    const r = await deleteQuestion(q.id)
    if (r.ok) onDelete()
    else setMsg({ ok: false, t: r.msg ?? "Не удалось удалить." })
  }

  return (
    <details className="adm-day adm-qa" open={!q.answer}>
      <summary>
        <span className={`adm-qa__st adm-qa__st--${cls}`}>{st}</span>
        <span className="adm-qa__t">{q.question}</span>
        <span className="adm-qa__d">{when(q.created_at)}</span>
      </summary>
      <div className="adm-qa__b">
        <p className="adm-hint">Автор: <b>{q.name || "имя не указано"}</b>. {q.name ? (q.show_name ? "Посетитель разрешил показать имя." : "Посетитель выбрал анонимность.") : "Вопрос анонимный."}</p>
        <label>{testimony ? "Свидетельство" : "Вопрос"} <small>можно поправить опечатки</small>
          <textarea value={question} onChange={(e) => setQ(e.target.value)} rows={3} maxLength={testimony ? 1000 - TESTIMONY_PREFIX.length : 1000} />
        </label>
        <label className="adm-check">
          <input type="checkbox" checked={showName} disabled={!q.name || !q.show_name} onChange={(e) => setShow(e.target.checked)} />
          Показывать имя автора на сайте{!q.name && " (имя не указано, будет «Аноним»)"}
        </label>
        {q.discussion_consent&&!testimony&&<p className="adm-hint">Автор разрешил открыть обсуждение до ответа.</p>}
        <label>{testimony ? "Комментарий модератора (обязателен для публикации)" : "Ответ"} <small>{testimony ? "Укажите краткое подтверждение проверки; текст будет виден посетителям." : "**жирный**, «> цитата», «- пункт»; стих из Библии оформится сам"}</small>
          <textarea value={answer} onChange={(e) => setA(e.target.value)} rows={6} maxLength={20000} />
        </label>
        <div className="adm-q__act">
          <button type="button" className="adm-qa__pub" disabled={busy || (!answer.trim() && (testimony || !q.discussion_consent))} onClick={() => save(true)}>{q.is_published ? "Обновить на сайте" : testimony ? "Опубликовать свидетельство" : answer.trim()?"Опубликовать ответ":"Открыть обсуждение"}</button>
          <button type="button" disabled={busy} onClick={() => save(false)}>{q.is_published ? "Скрыть с сайта" : "Сохранить черновик"}</button>
          <button type="button" className="danger" disabled={busy} onClick={remove}>Удалить</button>
        </div>
        {msg && <span className={msg.ok ? "adm__msg" : "adm__msg adm__msg--err"} role="status">{msg.t}</span>}
      </div>
    </details>
  )
}

export function QuestionsAdmin({ initial, available, sql }: { initial: Question[]; available: boolean; sql: string }) {
  const [list, setList] = useState<Question[]>(initial)
  if (!available) {
    return (
      <section className="adm-sec">
        <h2>Вопросы</h2>
        <p className="adm-hint">Чтобы вопросы заработали, один раз создайте таблицу в базе: откройте Supabase → SQL Editor → New query, вставьте код ниже и нажмите Run. Тот же код лежит в файле <b>supabase/migration_questions.sql</b>. После этого обновите эту страницу.</p>
        <pre className="adm-sql">{sql}</pre>
      </section>
    )
  }
  const fresh = list.filter((q) => !isTestimony(q) && !q.answer)
  const done = list.filter((q) => !isTestimony(q) && q.answer)
  const testimonies = list.filter(isTestimony)
  const upd = (q: Question) => setList((a) => a.map((x) => (x.id === q.id ? q : x)))
  const del = (id: number) => setList((a) => a.filter((x) => x.id !== id))
  return (
    <>
      <p><a className="textlink" href="/admin?s=community">Модерация молитвенных нужд и комментариев →</a></p>
      <p className="adm-hint">Посетители задают вопросы в блоке «Вопросы» после блога. Ответ показывается на сайте после публикации. При согласии автора можно открыть обсуждение до ответа. Имя автора видно, только если он сам отметил это и вы не сняли галочку.</p>
      <h2>Свидетельства {testimonies.filter(q => !q.is_published).length > 0 && <span className="adm-qa__cnt">{testimonies.filter(q => !q.is_published).length}</span>}</h2>
      <p className="adm-hint">Проверьте текст, уберите личные данные и добавьте краткий комментарий. После публикации свидетельство появится в отдельном блоке главной страницы.</p>
      {testimonies.length ? testimonies.map(q => <Item key={q.id} q={q} onChange={upd} onDelete={() => del(q.id)} />) : <p className="adm-hint">Новых свидетельств нет.</p>}
      <h2>Ждут ответа {fresh.length > 0 && <span className="adm-qa__cnt">{fresh.length}</span>}</h2>
      {fresh.length ? fresh.map((q) => <Item key={q.id} q={q} onChange={upd} onDelete={() => del(q.id)} />) : <p className="adm-hint">Новых вопросов нет.</p>}
      <h2>Отвеченные</h2>
      {done.length ? done.map((q) => <Item key={q.id} q={q} onChange={upd} onDelete={() => del(q.id)} />) : <p className="adm-hint">Пока нет ответов.</p>}
    </>
  )
}
