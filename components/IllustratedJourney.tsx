"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import styles from "./IllustratedJourney.module.css"

const stages = [
  { title: "Встреча со Христом", text: "Как началось моё хождение с Богом.", href: "/#story", action: "Читать мою историю" },
  { title: "Жизнь в церкви", text: "Община и путь в ученичестве.", href: "/ministry", action: "О моём служении" },
  { title: "Служение людям", text: "Молодёжь, проповедь и евангелизация.", href: "/ministry-hub", action: "Материалы служения" },
  { title: "Книги и свидетельства", text: "Истории и материалы для чтения.", href: "/my-testimonies", action: "Мои свидетельства" },
]

function Scene({ stage }: { stage: number }) {
  const id = useId().replace(/:/g, "")
  const skies = [["#a4cbed","#f7dfb3"],["#a9d8bd","#f3dfb7"],["#b9b4e8","#f4d0b9"],["#e2b9db","#f7dbab"]]
  const [top, bottom] = skies[stage]
  return <svg viewBox="0 0 360 224" className={styles.scene} aria-hidden="true">
    <defs>
      <linearGradient id={id} x1="0" x2="0.85" y1="0" y2="1"><stop stopColor={top}/><stop offset="1" stopColor={bottom}/></linearGradient>
    </defs>
    <rect width="360" height="224" fill={`url(#${id})`}/>
    <g className={styles.sun}>
      <circle cx="266" cy="58" r="31" fill="#fff1bc" opacity=".8"/>
      <circle cx="266" cy="58" r="39" fill="none" stroke="#fff4cc" strokeWidth="1.5" opacity=".7"/>
    </g>
    <path d="M0 148Q60 91 133 138T262 121Q313 101 360 126V224H0Z" fill="#698ea0" opacity=".52"/>
    <path d="M0 169Q78 116 156 159T280 153Q325 133 360 140V224H0Z" fill="#537d78" opacity=".72"/>
    {stage === 0 && <g stroke="#684e40" strokeWidth="5" strokeLinecap="round"><path d="M121 75v62m-20-43h40"/><path d="M121 139q38 25 4 41t-8 44" fill="none" stroke="#f0d7aa" strokeWidth="11"/></g>}
    {stage === 1 && <g stroke="#5b6652" strokeWidth="2.5" strokeLinejoin="round">
      <path d="M82 144v-38l42-31 42 31v38Z" fill="#f3d9a8"/><path d="m76 107 48-36 48 36" fill="#a5735b"/>
      <path d="M113 144v-20q11-17 22 0v20" fill="#9b735c"/><path d="M124 54v22m-8-15h16" strokeLinecap="round"/>
    </g>}
    {stage === 2 && <g stroke="#584771" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M78 104q27-20 54-3l29-14-12 20q-13 30-45 21l-25 9 10-19Z" fill="#f5e3cd"/>
      <path d="M104 108q-3-18-22-29 28 3 39 22" fill="#f5e3cd"/><circle cx="133" cy="101" r="2" fill="#584771"/>
    </g>}
    {stage === 3 && <g stroke="#735570" strokeWidth="3" strokeLinejoin="round">
      <path d="M124 108q-26-18-57-11v41q31-6 57 13 27-19 57-13V97q-31-7-57 11Z" fill="#f6e1ba"/>
      <path d="M124 108v43M76 110q20-2 38 9m-38 2q20-2 38 9m20-11q18-11 38-9m-38 20q18-11 38-9" fill="none"/>
    </g>}
    <path d="M0 190q78-30 163 0t197-11v45H0Z" fill="#426e65" opacity=".8"/>
    <g className={styles.leaves} stroke="#31594f" strokeWidth="2" fill="#87b096">
      <path d="M12 222Q38 180 56 160" fill="none"/><path d="M27 202q-17-20-13-32 19 8 20 24m5-9q-5-21 7-32 9 15 0 25m-13 20q18-16 32-10-10 15-30 15"/>
    </g>
  </svg>
}

export default function IllustratedJourney() {
  const [active, setActive] = useState(0)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const base = useId()
  const select = (i: number) => { setActive(i); buttons.current[i]?.focus() }
  const keyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = e.key === "ArrowRight" ? (i + 1) % stages.length : e.key === "ArrowLeft" ? (i + stages.length - 1) % stages.length : e.key === "Home" ? 0 : e.key === "End" ? stages.length - 1 : null
    if (next !== null) { e.preventDefault(); select(next) }
  }
  return <section id="ministry-path" className={styles.journey} aria-labelledby="ministry-path-title">
    <p className="label">История · служение</p>
    <h2 id="ministry-path-title">Мой путь со Христом<span className="dot">.</span></h2>
    <p className={styles.intro}>Выбери направление, чтобы узнать больше.</p>
    <div className={styles.panel} id={base + "-panel"} role="tabpanel" aria-labelledby={base + "-tab-" + active} tabIndex={0} data-stage={active}>
      <Scene stage={active}/>
      <div className={styles.content}>
        <span className={styles.count}>0{active + 1} / 0{stages.length}</span>
        <h3>{stages[active].title}</h3><p>{stages[active].text}</p>
        <a className="btn btn--dark" href={stages[active].href}>{stages[active].action} →</a>
        {active === 3 && <a className="textlink" href="/books">Открыть книги →</a>}
      </div>
    </div>
    <div className={styles.tabs} role="tablist" aria-label="Направления пути">
      {stages.map((s, i) => <button key={s.title} ref={el => { buttons.current[i] = el }} type="button" role="tab" id={base + "-tab-" + i}
        aria-controls={base + "-panel"} aria-selected={i === active} tabIndex={i === active ? 0 : -1}
        onClick={() => setActive(i)} onKeyDown={e => keyDown(e, i)}>
        <span>0{i + 1}</span>{s.title}
      </button>)}
    </div>
  </section>
}
