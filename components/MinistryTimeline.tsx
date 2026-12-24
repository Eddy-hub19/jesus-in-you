"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import { ministryPhases, type TimelineLanguage } from "@/lib/ministry-phases"
import styles from "./MinistryTimeline.module.css"

const copy = {
  ru: { title: "Мой путь со Христом", hint: "Пять этапов моей истории", story: "Читать мою историю", ministry: "О моём служении", steps: "Этапы пути", about: "Обо мне" },
  uk: { title: "Мій шлях із Христом", hint: "П’ять етапів моєї історії", story: "Читати мою історію", ministry: "Про моє служіння", steps: "Етапи шляху", about: "Про мене" },
  it: { title: "Il mio cammino con Cristo", hint: "Cinque tappe della mia storia", story: "Leggi la mia storia", ministry: "Il mio ministero", steps: "Tappe del cammino", about: "Su di me" },
  en: { title: "My journey with Christ", hint: "Five stages of my story", story: "Read my story", ministry: "My ministry", steps: "Journey stages", about: "About me" },
}
const icons = [
  <><path d="M12 30V13l8-5 8 5v17M9 15l11-8 11 8M17 30v-9h6v9"/></>,
  <><path d="M6 24h28M11 24l5-12h11l5 12M13 28h3m12 0h3"/><path d="M17 15h8"/></>,
  <><path d="M20 6v27M11 15h18"/></>,
  <><path d="M8 31V17l12-9 12 9v14M15 31V20h10v11M20 5v5m-3-3h6"/></>,
  <><path d="M6 14q7-3 14 2 7-5 14-2v15q-7-3-14 2-7-5-14-2zM20 16v15"/></>,
]
const links = ["/#about", "/#story", "/#story", "/ministry", "/ministry-hub"]

export default function MinistryTimeline({ lang = "ru" }: { lang?: TimelineLanguage }) {
  const [active, setActive] = useState(0)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const id = useId()
  const t = copy[lang], phases = ministryPhases[lang]
  const select = (i: number) => { setActive(i); buttons.current[i]?.focus() }
  function keyDown(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const next = e.key === "ArrowRight" || e.key === "ArrowDown" ? (i + 1) % phases.length
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (i + phases.length - 1) % phases.length
      : e.key === "Home" ? 0 : e.key === "End" ? phases.length - 1 : null
    if (next !== null) { e.preventDefault(); select(next) }
  }
  return <section className={styles.timeline} aria-labelledby={id + "-title"}>
    <div className={styles.heading}><p className="label">{t.steps}</p><h2 id={id + "-title"}>{t.title}<span className="dot">.</span></h2><p>{t.hint}</p></div>
    <div className={styles.tabs} role="tablist" aria-label={t.steps}>
      {phases.map(([title], i) => <button key={title} ref={el => { buttons.current[i] = el }} type="button" role="tab"
        id={id + "-tab-" + i} aria-controls={id + "-panel"} aria-selected={i === active} tabIndex={i === active ? 0 : -1}
        onClick={() => setActive(i)} onKeyDown={e => keyDown(e, i)}>
        <span className={styles.icon} aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{icons[i]}</svg></span>
        <span className={styles.number}>0{i + 1}</span><span>{title}</span>
      </button>)}
    </div>
    <div className={styles.panel} id={id + "-panel"} role="tabpanel" aria-labelledby={id + "-tab-" + active} tabIndex={0} data-stage={active}>
      <div className={styles.art} aria-hidden="true">
        <svg viewBox="0 0 360 190" preserveAspectRatio="xMidYMid slice">
          <g className={styles.far} fill="none" stroke="currentColor" strokeWidth="1.2">
            {Array.from({length: 8}, (_, i) => <path key={i} d={`M-30 ${45 + i * 15} Q75 ${-40 + i * 15} 185 ${35 + i * 15} T390 ${12 + i * 15}`}/>)}
          </g>
          <g className={styles.near} fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="266" cy="68" r="33"/><circle cx="266" cy="68" r="43"/><circle cx="266" cy="68" r="53"/>
            <path d="M-10 154Q80 98 174 145T380 111M-10 166Q80 110 174 157T380 123M-10 178Q80 122 174 169T380 135"/>
          </g>
        </svg>
      </div>
      <div className={styles.content}><span className={styles.number}>0{active + 1} / 0{phases.length}</span>
        <h3>{phases[active][0]}</h3><p>{phases[active][1]}</p>
        <a className="textlink" href={links[active]}>{active === 0 ? t.about : active >= 3 ? t.ministry : t.story} →</a>
      </div>
    </div>
    <div className={styles.progress} aria-hidden="true"><span style={{width: `${(active + 1) / phases.length * 100}%`}}/></div>
  </section>
}
