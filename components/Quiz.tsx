"use client"

import { useEffect, useRef, useState } from "react"
import type { Q, Quiz as QuizData } from "@/lib/quizzes"
import { dailyReading } from "@/lib/daily-verse"
import { FavoriteVerseButton } from "@/components/VerseFavorites"
import styles from "./QuizExperience.module.css"

type Run = Q & { shown: string[]; right: number }
const KEY = "qz-dismissed"
const DONE = "qz-done"
const DAILY_KEY = "christinyou-daily-reading-dismissed"
const BEST_KEY = "christinyou-quiz-best-v1"
type Best = Record<string,{score:number;total:number}>
function readBest():Best{try{const v=JSON.parse(localStorage.getItem(BEST_KEY)||"{}");return v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).filter(([,r])=>!!r&&typeof r==="object"&&Number.isInteger((r as Best[string]).score)&&Number.isInteger((r as Best[string]).total)&&(r as Best[string]).total>0&&(r as Best[string]).score>=0&&(r as Best[string]).score<=(r as Best[string]).total)) as Best:{}}catch{return {}}}

const shuffle = <T,>(a: T[]) => {
  const n = [...a]
  for (let i = n.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[n[i], n[j]] = [n[j], n[i]]
  }
  return n
}
const prepare = (z: QuizData): Run[] =>
  z.questions.map((q) => {
    const idx = q.fixed ? q.o.map((_, i) => i) : shuffle(q.o.map((_, i) => i))
    return { ...q, shown: idx.map((i) => q.o[i]), right: idx.indexOf(q.a) }
  })

const doneIds = (): string[] => { try { return JSON.parse(localStorage.getItem(DONE) || "[]") } catch { return [] } }
const markDone = (id: string) => { try { const d = doneIds(); if (!d.includes(id)) localStorage.setItem(DONE, JSON.stringify([...d, id])) } catch {} }

const verdict = (s: number, n: number) => {
  const r = n ? s / n : 0
  return r >= 0.9 ? ["Знаток!", "Ты отлично знаешь Писание. Теперь самое важное: жить этим каждый день."]
    : r >= 0.6 ? ["Очень хороший результат!", "Ты многое знаешь. Перечитай стихи, которые мы разобрали, и сыграй ещё раз."]
    : r >= 0.3 ? ["Хорошее начало!", "Слово Божье можно изучать всю жизнь. Попробуй другую викторину или сыграй эту ещё раз."]
    : ["Всё только начинается", "Не переживай: главное, что Бог любит тебя. Прочитай Ин. 3:16 и попробуй снова."]
}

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
  const [daily, setDaily] = useState<ReturnType<typeof dailyReading> | null>(null)
  const [dailyOpen, setDailyOpen] = useState(false)
  const seenDay = useRef("")
  const [peek, setPeek] = useState<"hidden" | "shown" | "fab">("hidden")
  const [open, setOpen] = useState(false)
  const [all, setAll] = useState<QuizData[] | null>(null)
  const [loadErr, setLoadErr] = useState(false)
  const [qz, setQz] = useState<QuizData | null>(null)
  const [run, setRun] = useState<Run[]>([])
  const [i, setI] = useState(-1)
  const [pickN, setPickN] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState<Run[]>([])
  const [practice, setPractice] = useState(false)
  const [best,setBest]=useState<Best>({})
  const [query,setQuery]=useState("")
  const [streak,setStreak]=useState(0)
  const dlg = useRef<HTMLDialogElement>(null)
  const next = useRef<HTMLButtonElement>(null)

  const dismissed = () => { try { return sessionStorage.getItem(KEY) === "1" } catch { return false } }
  const dismiss = () => { try { sessionStorage.setItem(KEY, "1") } catch {} setPeek("fab") }

  useEffect(() => {
    if (location.pathname !== "/" || new URLSearchParams(location.search).has("quiz")) return
    let last = ""
    const refresh = () => {
      const reading = dailyReading()
      if (reading.date === last) return
      last = reading.date
      setDaily(reading)
      try { seenDay.current = localStorage.getItem(DAILY_KEY) || seenDay.current } catch {}
      setDailyOpen(new URLSearchParams(location.search).get("verse") === "1")
    }
    refresh()
    const timer = window.setInterval(refresh, 30000)
    return () => window.clearInterval(timer)
  }, [])

  const closeDaily = () => {
    if (daily) {
      seenDay.current = daily.date
      try { localStorage.setItem(DAILY_KEY, daily.date) } catch {}
    }
    setDailyOpen(false)
  }

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("quiz")
    if (q === "open") { setOpen(true); return }
    if (q === "peek") { setPeek("shown"); return }
    if (dismissed()) { setPeek("fab"); return }
    setPeek("fab")
  }, [])

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  useEffect(() => {
    if (!open || all) return
    setLoadErr(false)
    fetch("/api/quiz")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: QuizData[]) => { if (!Array.isArray(d) || !d.length) throw 0; setAll(d); setQz(d.length === 1 ? d[0] : null); setI(-1) })
      .catch(() => setLoadErr(true))
  }, [open, all])

  const begin = (z: QuizData) => { setStreak(0); setQz(z); setRun(prepare(z)); setI(0); setPickN(null); setScore(0); setMissed([]); setPractice(false) }
  const retryMissed = () => {
    setStreak(0); setRun(missed); setMissed([]); setPractice(true); setI(0); setPickN(null); setScore(0)
  }
  const play = () => { setPeek("fab"); try { sessionStorage.setItem(KEY, "1") } catch {} setOpen(true) }
  const answer = (n: number) => {
    if (pickN !== null) return
    setPickN(n)
    if (n === run[i].right) {setScore((s) => s + 1);setStreak(v=>v+1)}
    else {setMissed((items) => [...items, run[i]]);setStreak(0)}
    setTimeout(() => next.current?.focus(), 50)
  }
  const total = run.length
  const finished = qz !== null && i === total && total > 0
  useEffect(()=>{if(open)setBest(readBest())},[open])
  useEffect(() => { if (finished && qz && !practice) {markDone(qz.id);try{const next=readBest(),previous=next[qz.id];if(!previous||score/total>previous.score/previous.total)next[qz.id]={score,total};localStorage.setItem(BEST_KEY,JSON.stringify(next));setBest(next)}catch{}} }, [finished, qz, practice, score, total])

  const q = i >= 0 && i < total ? run[i] : null
  const left = all && qz ? all.filter((z) => z.id !== qz.id) : []

  return (
    <>
      {dailyOpen && daily && !open && (
        <div className="qz-peek" role="dialog" aria-label="Стих и молитва дня">
          <div className="qz-bubble" style={{ maxHeight: "min(65vh, 430px)", overflowY: "auto", overscrollBehavior: "contain" }}>
            <button className="qz-x" onClick={closeDaily} aria-label="Закрыть стих дня">✕</button>
            <b>Стих дня</b>
            <span style={{ fontSize: "0.95em", lineHeight: 1.45 }}>«{daily.verse}»</span>
            <strong style={{ color: "#88513a", fontSize: "0.9em" }}>{daily.reference}</strong>
            <FavoriteVerseButton reference={daily.reference} text={daily.verse} />
            <div style={{ borderTop: "1px solid #e8dfd3", marginTop: 10, paddingTop: 10 }}>
              <strong>Молитва дня</strong>
              <p style={{ margin: "6px 0", fontSize: "0.92em", lineHeight: 1.45 }}>{daily.prayer} Аминь.</p>
            </div>
            <div className="qz-bubble__btns"><button className="btn btn--accent" onClick={closeDaily}>Аминь</button><button className="qz-later" onClick={closeDaily}>Позже</button></div>
          </div>
          <div className="qz-jesus"><Jesus /></div>
        </div>
      )}
      {peek === "shown" && !dailyOpen && !open && (
        <div className="qz-peek" role="dialog" aria-label="Предложение сыграть в викторину">
          <div className="qz-bubble">
            <button className="qz-x" onClick={dismiss} aria-label="Закрыть">✕</button>
            <b>Хочешь поиграть?</b>
            <span>Проверь свои знания Библии и богословия: выбери тему и узнай ответы с пояснениями.</span>
            <div className="qz-bubble__btns">
              <button className="btn btn--accent" onClick={play}>Играть</button>
              <button className="qz-later" onClick={dismiss}>Позже</button>
            </div>
          </div>
          <div className="qz-jesus"><Jesus /></div>
        </div>
      )}
      {peek === "fab" && !open && !dailyOpen && (
        <button className="qz-fab" onClick={play} aria-label="Викторина"><Heart /></button>
      )}

      <dialog ref={dlg} className={`qz ${styles.experience}`} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === dlg.current) setOpen(false) }} aria-label="Викторина">
        <div className="qz__in">
          <div className="qz__top">
            <span className="label">Викторина{qz ? ` · ${qz.title}` : ""}</span>
            <button className="qz-x" onClick={() => setOpen(false)} aria-label="Закрыть">✕</button>
          </div>

          {!all && (
            <div className="qz__start">
              {loadErr ? (
                <>
                  <p>Не получилось загрузить викторину.</p>
                  <button className="btn btn--accent" onClick={() => { setLoadErr(false); setAll(null); setOpen(false); setTimeout(() => setOpen(true), 0) }}>Попробовать ещё раз</button>
                </>
              ) : (
                <p>Загружаю…</p>
              )}
            </div>
          )}

          {all && !qz && (
            <div className="qz__pick">
              <div className={styles.guide}><img src="/academy/mentor-5.webp" alt="" width="110" height="110"/><div><h2>Библейский вызов</h2><p>Выбери викторину. Без таймера и спешки — после каждого ответа разберём смысл.</p></div></div><label className={styles.search}>Найти викторину<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Название или тема"/></label>
              <ul className="qz__list">
                {all.filter(z=>(z.title+" "+(z.intro??"")+" "+z.questions.map(q=>q.kind).join(" ")).toLocaleLowerCase("ru").includes(query.trim().toLocaleLowerCase("ru"))).map((z) => (
                  <li key={z.id}>
                    <button type="button" className="qz__choice" onClick={() => begin(z)}>
                      <span><b>{z.title}</b><small style={{display:"block",fontWeight:400,marginTop:4}}>{z.questions.length} вопросов{best[z.id]?" · Лучший результат "+Math.round(best[z.id].score/best[z.id].total*100)+"%":""}</small></span>
                      {doneIds().includes(z.id) && <em>Пройдена</em>}
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {qz && i === -1 && (
            <div className="qz__start">
              <div className={styles.avatar}><img src="/academy/mentor-4.webp" alt="" width="150" height="150"/></div>
              <h2>{qz.title}</h2>
              <p>{qz.intro || `${qz.questions.length} вопросов. После каждого ответа я покажу пояснение.`}</p>
              <button className="btn btn--lg btn--accent" onClick={() => begin(qz)}>Начать <span className="circ"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span></button>
            </div>
          )}

          {q && (
            <div className="qz__q" key={`${qz?.id}-${i}`}>
              <div className="qz__bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={i + 1}><i style={{ width: `${((i + (pickN !== null ? 1 : 0)) / total) * 100}%` }} /></div>
              <div className={styles.hud}><span>Вопрос {i+1}/{total}</span><span>✓ {score} верно</span><span>✦ Серия {streak}</span></div><p className="qz__meta"><span>{q.kind}</span><span>{practice?"Повторение":"Без таймера"}</span></p>
              <h3>{q.q}</h3>
              <div className="qz__opts">
                {q.shown.map((t, n) => (
                  <button
                    key={n}
                    className={`qz__opt${pickN !== null && n === q.right ? " is-right" : ""}${pickN === n && n !== q.right ? " is-wrong" : ""}`}
                    onClick={() => answer(n)}
                    disabled={pickN !== null}
                  >
                    <span className={styles.optionLetter}>{String.fromCharCode(65+n)}</span><span>{t}</span>
                  </button>
                ))}
              </div>
              {pickN !== null && (
                <div className="qz__why" role="status">
                  <div className={styles.reply}><img src={pickN===q.right?"/academy/mentor-3.webp":"/academy/mentor-2.webp"} alt="" width="55" height="55"/><div><b>{pickN === q.right ? "Верно!" : "Попробуем разобраться."}</b> {q.why}</div></div>
                </div>
              )}
              {pickN !== null && (
                <button ref={next} className="btn btn--accent" onClick={() => { setPickN(null); setI((x) => x + 1) }}>{i === total - 1 ? "Узнать результат" : "Дальше"}</button>
              )}
            </div>
          )}

          {finished && qz && (
            <div className="qz__end">
              <div className="qz__score"><Heart /><b>{score}</b><span>из {total}</span></div>
              <h2>{verdict(score, total)[0]}</h2><p className={styles.result}>{Math.round(score/total*100)}% правильных ответов{!practice&&best[qz.id]?" · Личный рекорд "+Math.round(best[qz.id].score/best[qz.id].total*100)+"%":""}</p>
              <p>{verdict(score, total)[1]}</p>
              {missed.length > 0 && (
                <section aria-label="Разбор ошибок" style={{ textAlign: "left", margin: "16px 0" }}>
                  <h3>Разбор ошибок</h3>
                  <ul>{missed.map((item, index) => (
                    <li key={index} style={{ marginBottom: 12 }}>
                      <b>{item.q}</b>
                      <div>Правильный ответ: {item.shown[item.right]}</div>
                      {item.why && <small>{item.why}</small>}
                    </li>
                  ))}</ul>
                </section>
              )}
              {left.length > 0 && <p className="qz__more">Есть ещё викторины: {left.map((z) => z.title).join(", ")}.</p>}
              <div className="qz__endbtns">
                {missed.length > 0 && <button className="btn btn--accent" onClick={retryMissed}>Повторить ошибки</button>}
                {all && all.length > 1 && <button className="btn btn--outline" onClick={() => { setQz(null); setI(-1); setQuery("") }}>Другая викторина</button>}
                <button className="btn btn--outline" onClick={() => begin(qz)}>Сыграть ещё раз</button>
                <button className="btn btn--outline" onClick={() => setOpen(false)}>Закрыть</button>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
