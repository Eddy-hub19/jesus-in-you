"use client"

import { useActionState, useEffect, useId, useState } from "react"
import { askQuestion, type AskState } from "@/app/ask/actions"
import { submitCommunityQuestion } from "@/app/community/actions"

export default function AskForm({community=false}:{community?:boolean}) {
  const [s, action, pending] = useActionState<AskState, FormData>((state, data) => community && data.get("discussion_consent") === "on" ? submitCommunityQuestion(state,data) : askQuestion(state,data), null)
  return <AskUI s={s} action={action} pending={pending} community={community} />
}

export function AskUI({ s, action, pending, community=false }: { s: AskState; action: (fd: FormData) => void; pending: boolean; community?:boolean }) {
  const [name, setName] = useState("")
  const [sent, setSent] = useState(false)
  const [n, setN] = useState(0)
  const [length, setLength] = useState(0)
  const lengthId = useId()

  useEffect(() => { if (s?.ok) setSent(true) }, [s])

  if (sent) {
    return (
      <div className="qa__ask qa__ask--done" role="status">
        <h3>Вы задали вопрос</h3>
        <p>Спасибо! Вопрос отправлен на проверку. После публикации его смогут увидеть посетители сайта.</p>
        <button type="button" className="btn btn--outline" onClick={() => { setSent(false); setName(""); setLength(0); setN((x) => x + 1) }}>Задать ещё один вопрос</button>
      </div>
    )
  }
  return (
    <form className="qa__ask" action={action} key={n}>
      <h3>Задать вопрос</h3>
      <p>Напиши, что тебя волнует. После проверки вопрос и ответ могут появиться на сайте.</p>
      <label>
        Ваш вопрос
        <textarea name="question" rows={4} minLength={10} maxLength={1000} required aria-describedby={lengthId} onChange={e=>setLength(e.target.value.length)} placeholder="О вере, о жизни с Богом, о служении…" />
        <small id={lengthId}>{length} / 1000 символов · минимум 10</small>
      </label>
      <label>
        Имя <small>необязательно</small>
        <input name="name" maxLength={60} autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="qa__check">
        <input type="checkbox" name="show_name" disabled={!name.trim()} />
        <span>Показать моё имя рядом с вопросом<small>Если не отмечено, вопрос будет опубликован анонимно.</small></span>
      </label>
      {community&&<label className="qa__check"><input type="checkbox" name="discussion_consent"/><span>Разрешаю открыть вопрос для обсуждения после проверки, даже до ответа Даниила.<small>Другие посетители смогут оставить комментарии. Не указывайте личные данные.</small></span></label>}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="qa__hp" />
      <div className="qa__send">
        <button className="btn btn--accent" disabled={pending}>{pending ? "Отправляю…" : "Отправить вопрос"}</button>
        {s?.msg && <span className="qa__err" role="alert">{s.msg}</span>}
      </div>
    </form>
  )
}
