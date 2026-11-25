"use client"

import { useEffect, useRef, useState } from "react"
import { QUIZ, type Q } from "@/lib/quiz"

type Run = Q & { shown: string[]; right: number }
const KEY = "qz-dismissed"

const shuffle = <T,>(a: T[]) => {
  const n = [...a]
  for (let i = n.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[n[i], n[j]] = [n[j], n[i]]
  }
  return n
}
const prepare = (): Run[] =>
  QUIZ.map((q) => {
    const idx = q.fixed ? q.o.map((_, i) => i) : shuffle(q.o.map((_, i) => i))
    return { ...q, shown: idx.map((i) => q.o[i]), right: idx.indexOf(q.a) }
  })

const verdict = (s: number) =>
  s >= 18 ? ["Знаток любви!", "Ты отлично знаешь, что Библия говорит о любви. Теперь самое важное: жить этим каждый день."]
  : s >= 12 ? ["Очень хороший результат!", "Ты многое знаешь о Божьей любви. Перечитай стихи, которые мы разобрали, и сыграй ещё раз."]
  : s >= 6 ? ["Хорошее начало!", "Любовь Бога можно изучать всю жизнь. Перечитай 1 Коринфянам 13 и попробуй ещё раз."]
  : ["Всё только начинается", "Не переживай: главное, что Бог любит тебя. Прочитай Ин. 3:16 и сыграй ещё раз."]

function Jesus() {
  return (
    <svg viewBox="0 0 160 200" aria-hidden="true">
      <circle cx="80" cy="84" r="50" fill="#F7C873" opacity=".28" />
      <circle cx="80" cy="84" r="50" fill="none" stroke="#F0B25E" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
      <path d="M10 200C14 156 44 134 80 134s66 22 70 66Z" fill="#FFF6E8" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" />
      <path d="M26 200c2-26 14-44 34-52 6 22 14 36 20 52Z" fill="#E9B79B" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" opacity=".9" />
      <path d="M80 134l-22 14c10 8 34 8 44 0Z" fill="#F7CBAE" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" />
      <path d="M46 86c-6-48 62-58 68 0 2 24 8 38 14 52-18-10-30-10-48-10s-30 0-48 10c6-14 12-28 14-52Z" fill="#9A6B4A" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="80" cy="88" rx="27" ry="32" fill="#F7CBAE" stroke="#8A5A3A" strokeWidth="3" />
      <path d="M53 80c4-22 20-30 28-30 12 0 26 10 26 30-8-8-16-16-26-18-8 4-18 12-28 18Z" fill="#9A6B4A" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" />
      <path d="M54 96c2 26 14 34 26 34s24-8 26-34c-6 8-14 10-26 10S60 104 54 96Z" fill="#9A6B4A" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" />
      <path d="M68 92q4 4 8 0M84 92q4 4 8 0" fill="none" stroke="#5B3A22" strokeWidth="2.500" strokeLinecap="round" />
      <path d="M72 108q8 6 16 0" fill="none" stroke="#FFF1E4" strokeWidth="3" strokeLinecap="round" />
      <g className="qz-wave">
        <path d="M126 156c4-14 10-26 10-40 0-6 8-6 8 0v12c0 6 0 10-2 18" fill="#F7CBAE" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M138 108v-14c0-6 8-6 8 0v16M146 108v-10c0-6 8-6 8 0v18" fill="#F7CBAE" stroke="#8A5A3A" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  )
}

const Heart = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4 15.500 2.500 10.500 5.500 7.500c2.200-2 5-1.500 6.500 1 1.500-2.500 4.300-3 6.500-1 3 3 1.500 8-6.500 13.500Z" fill="currentColor" /></svg>
)

export default function Quiz() {
  const [peek, setPeek] = useState<"hidden" | "shown" | "fab">("hidden")
  const [open, setOpen] = useState(false)
  const [run, setRun] = useState<Run[]>([])
  const [i, setI] = useState(-1) // -1 старт, 0..19 вопросы, 20 итог
  const [pick, setPick] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const dlg = useRef<HTMLDialogElement>(null)
  const next = useRef<HTMLButtonElement>(null)

  const dismissed = () => { try { return sessionStorage.getItem(KEY) === "1" } catch { return false } }
  const dismiss = () => { try { sessionStorage.setItem(KEY, "1") } catch {} setPeek("fab") }

  // Иисус выезжает справа, когда посетитель пролистал немного страницы
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("quiz")
    if (q === "open") { setOpen(true); return }
    if (q === "peek") { setPeek("shown"); return }
    if (dismissed()) { setPeek("fab"); return }
    const onScroll = () => {
      if (scrollY > innerHeight * 0.7) { setPeek("shown"); removeEventListener("scroll", onScroll) }
    }
    addEventListener("scroll", onScroll, { passive: true })
    onScroll()
    return () => removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const start = () => { setRun(prepare()); setI(0); setPick(null); setScore(0) }
  const play = () => { setPeek("fab"); try { sessionStorage.setItem(KEY, "1") } catch {} if (i === -1 || i === 20) { setI(-1) } setOpen(true) }
  const answer = (n: number) => {
    if (pick !== null) return
    setPick(n)
    if (n === run[i].right) setScore((s) => s + 1)
    setTimeout(() => next.current?.focus(), 50)
  }
  const go = () => { setPick(null); setI((x) => x + 1) }

  const q = i >= 0 && i < 20 ? run[i] : null

  return (
    <>
      {peek === "shown" && (
        <div className="qz-peek" role="dialog" aria-label="Предложение сыграть в викторину">
          <div className="qz-bubble">
            <button className="qz-x" onClick={dismiss} aria-label="Закрыть">✕</button>
            <b>Хочешь поиграть?</b>
            <span>Викторина о любви: 20 вопросов о том, что говорит Библия.</span>
            <div className="qz-bubble__btns">
              <button className="btn btn--accent" onClick={play}>Играть</button>
              <button className="qz-later" onClick={dismiss}>Позже</button>
            </div>
          </div>
          <div className="qz-jesus"><Jesus /></div>
        </div>
      )}
      {peek === "fab" && !open && (
        <button className="qz-fab" onClick={play} aria-label="Викторина о любви"><Heart /></button>
      )}

      <dialog ref={dlg} className="qz" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === dlg.current) setOpen(false) }} aria-label="Викторина о любви">
        <div className="qz__in">
          <div className="qz__top">
            <span className="label">Викторина · Любовь</span>
            <button className="qz-x" onClick={() => setOpen(false)} aria-label="Закрыть">✕</button>
          </div>

          {i === -1 && (
            <div className="qz__start">
              <div className="qz__jesus"><Jesus /></div>
              <h2>Что ты знаешь о любви?</h2>
              <p>20 вопросов: закончи цитату, найди лишнее, угадай, где это написано. После каждого ответа я покажу стих.</p>
              <button className="btn btn--lg btn--accent" onClick={start}>Начать <span className="circ"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span></button>
            </div>
          )}

          {q && (
            <div className="qz__q" key={i}>
              <div className="qz__bar" role="progressbar" aria-valuemin={0} aria-valuemax={20} aria-valuenow={i + 1}><i style={{ width: `${((i + (pick !== null ? 1 : 0)) / 20) * 100}%` }} /></div>
              <p className="qz__meta"><span>{q.kind}</span><span>{i + 1} / 20</span></p>
              <h3>{q.q}</h3>
              <div className="qz__opts">
                {q.shown.map((t, n) => (
                  <button
                    key={n}
                    className={`qz__opt${pick !== null && n === q.right ? " is-right" : ""}${pick === n && n !== q.right ? " is-wrong" : ""}`}
                    onClick={() => answer(n)}
                    disabled={pick !== null}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {pick !== null && (
                <div className="qz__why" role="status">
                  <b>{pick === q.right ? "Верно!" : "Не совсем."}</b> {q.why}
                </div>
              )}
              {pick !== null && (
                <button ref={next} className="btn btn--accent" onClick={go}>{i === 19 ? "Узнать результат" : "Дальше"}</button>
              )}
            </div>
          )}

          {i === 20 && (
            <div className="qz__end">
              <div className="qz__score"><Heart /><b>{score}</b><span>из 20</span></div>
              <h2>{verdict(score)[0]}</h2>
              <p>{verdict(score)[1]}</p>
              <div className="qz__endbtns">
                <button className="btn btn--accent" onClick={() => { setI(-1); start() }}>Сыграть ещё раз</button>
                <button className="btn btn--outline" onClick={() => setOpen(false)}>Закрыть</button>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
