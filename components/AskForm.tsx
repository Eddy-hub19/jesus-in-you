"use client"

import { useActionState, useEffect, useState } from "react"
import { askQuestion, type AskState } from "@/app/ask/actions"

export default function AskForm() {
  const [s, action, pending] = useActionState<AskState, FormData>(askQuestion, null)
  return <AskUI s={s} action={action} pending={pending} />
}

// Вид формы отделён от отправки. Без класса reveal: блоки, появляющиеся после загрузки страницы, иначе остаются невидимыми.
export function AskUI({ s, action, pending }: { s: AskState; action: (fd: FormData) => void; pending: boolean }) {
  const [name, setName] = useState("")
  const [sent, setSent] = useState(false)
  const [n, setN] = useState(0) // меняется, чтобы очистить форму после «Задать ещё вопрос»

  // каждый новый успешный ответ сервера = «вопрос отправлен»
  useEffect(() => { if (s?.ok) setSent(true) }, [s])

  if (sent) {
    return (
      <div className="qa__ask qa__ask--done" role="status">
        <h3>Вы задали вопрос</h3>
        <p>Спасибо! Он у меня. Ждите ответ: когда я отвечу, он появится здесь, в этом блоке.</p>
        <button type="button" className="btn btn--outline" onClick={() => { setSent(false); setName(""); setN((x) => x + 1) }}>Задать ещё один вопрос</button>
      </div>
    )
  }
  return (
    <form className="qa__ask" action={action} key={n}>
      <h3>Задать вопрос</h3>
      <label>
        Ваш вопрос
        <textarea name="question" rows={4} minLength={10} maxLength={1000} required placeholder="О вере, о жизни с Богом, о служении…" />
      </label>
      <label>
        Имя <small>необязательно</small>
        <input name="name" maxLength={60} autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="qa__check">
        <input type="checkbox" name="show_name" disabled={!name.trim()} />
        <span>Показать моё имя рядом с вопросом<small>Если не отмечено, вопрос будет опубликован анонимно.</small></span>
      </label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="qa__hp" />
      <div className="qa__send">
        <button className="btn btn--accent" disabled={pending}>{pending ? "Отправляю…" : "Отправить вопрос"}</button>
        {s?.msg && <span className="qa__err" role="alert">{s.msg}</span>}
      </div>
    </form>
  )
}
