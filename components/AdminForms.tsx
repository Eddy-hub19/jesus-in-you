"use client"

import { useActionState } from "react"
import { login, save, type State } from "@/app/admin/actions"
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

const ids = (g: string) => "g-" + g.replace(/\s+/g, "-")

export function TextsForm({ fields, values }: { fields: Field[]; values: Record<string, string> }) {
  const [s, action, pending] = useActionState<State, FormData>(save, null)
  const groups = [...new Set(fields.map((f) => f.group))]

  const input = (f: Field) => (
    <label key={f.key}>
      {f.label}
      {f.long ? (
        <textarea name={f.key} defaultValue={values[f.key]} rows={f.rows ?? 4} />
      ) : (
        <input name={f.key} defaultValue={values[f.key]} />
      )}
      {f.hint && <small>{f.hint}</small>}
    </label>
  )

  return (
    <>
      <div className="adm-layout">
        <nav className="adm-nav" aria-label="Разделы">
          {groups.map((g) => (
            <a key={g} href={"#" + ids(g)}>{g}</a>
          ))}
        </nav>
        <form action={action} className="adm-form">
          {groups.map((g) => {
            const gf = fields.filter((f) => f.group === g)
            const subs = [...new Set(gf.filter((f) => f.sub).map((f) => f.sub!))]
            return (
              <section key={g} id={ids(g)} className="adm-sec">
                <h2>{g}</h2>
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
            )
          })}
          <div className="adm__bar">
            <button className="btn btn--accent" disabled={pending}>{pending ? "Сохраняю…" : "Сохранить"}</button>
            {s?.msg && <span className={s.ok ? "adm__msg" : "adm__msg adm__msg--err"} role="status">{s.msg}</span>}
          </div>
        </form>
      </div>
    </>
  )
}
