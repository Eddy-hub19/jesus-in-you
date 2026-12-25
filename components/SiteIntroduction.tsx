"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./SiteIntroduction.module.css"
import GuideRecording from "./GuideRecording"

const key = "christinyou-site-introduction-v1"
const steps = [
  { title:"Добро пожаловать!", text:"Я Даниил, и я рад познакомиться с тобой. Это пространство о жизни со Христом — истории, Писание, служение и живое общение.", image:1, tag:"Знакомство", href:"/about", action:"Познакомиться со мной", audio:"Знакомство", tone:"sage" },
  { title:"История, которая продолжается", text:"Пройди вместе со мной историю встречи с Иисусом. В свидетельствах я делюсь тем, как Господь вёл меня и исцелял моё сердце.", image:2, tag:"Мой путь", href:"/my-testimonies", action:"Читать истории", audio:"Истории", tone:"coral" },
  { title:"Открой Слово Божье", text:"Выбирай книгу и главу, сравнивай переводы, слушай Аудио-Библию и сохраняй стихи. Начать можно без регистрации.", image:4, tag:"Библия", href:"/account?view=bible", action:"Открыть Библию", audio:"Библиотека", tone:"blue" },
  { title:"Учись в своём темпе", text:"В Академии жизни во Христе тебя ждут настоящие учебные программы, проверочные вопросы и отметки прогресса. Здесь не нужно доказывать свою ценность — исследуй Писание из любви.", image:5, tag:"Академия", href:"/account?view=school", action:"Посмотреть программу", audio:"Библиотека", tone:"plum" },
  { title:"Найди своё сообщество", text:"Читай размышления, оставляй вопросы, поддерживай молитвой. Если захочешь, создай профиль и поделись тем, что укрепляет других.", image:3, tag:"Общение", href:"/account?view=feed", action:"Открыть ленту", audio:"Сообщество", tone:"sage" },
  { title:"Это твоё пространство", text:"Здесь можно вести закрытый дневник, сохранять материалы и управлять настройками приватности. А я всегда рядом — нажми на мой образ, когда захочешь подсказку.", image:0, tag:"Мой аккаунт", href:"/account", action:"Открыть моё пространство", audio:"Мой аккаунт", tone:"blue" },
] as const

export default function SiteIntroduction() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState(0)
  const [open, setOpen] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const url = new URL(window.location.href)
    const requested = url.searchParams.get("tour") === "1"
    let seen = false
    try { seen = localStorage.getItem(key) === "seen" } catch {}
    if (requested) {
      url.searchParams.delete("tour")
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
    }
    if (requested || !seen) setOpen(true)
  }, [])
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])
  function finish() { try { localStorage.setItem(key, "seen") } catch {} setOpen(false) }
  function change(n: number) {
    setStep(Math.max(0, Math.min(steps.length - 1, n)))
    requestAnimationFrame(() => heading.current?.focus({preventScroll:true}))
  }
  const current = steps[step]
  return <dialog id="site-tour" ref={dialog} className={styles.dialog} aria-labelledby="tour-title" aria-describedby="tour-description"
    onCancel={e => { e.preventDefault(); finish() }} onClose={finish}
    onClick={e => { if (e.target === e.currentTarget) finish() }}>
    <div className={styles.inner}>
      <div className={styles.top}><span>Христос в тебе · Знакомство с сайтом</span><button type="button" onClick={finish} aria-label="Закрыть знакомство">×</button></div>
      <div className={styles.stage}>
        <div className={styles.art} data-tone={current.tone} aria-hidden="true">
          <span className={styles.rings}/><span className={styles.orbit}/><span className={styles.spark}>✦</span><span className={styles.spark2}>✧</span>
          <div className={styles.character} key={current.image}><img src={`/academy/mentor-${current.image}.webp`} alt="" width="360" height="360"/></div>
          <span className={styles.artLabel}>Даниил · проводник</span>
        </div>
        <div className={styles.content}>
          <div className={styles.copy} key={step}>
            <p className={styles.tag}>{current.tag} · {step + 1} из {steps.length}</p>
            <h2 id="tour-title" ref={heading} tabIndex={-1}>{current.title}</h2>
            <p id="tour-description">{current.text}</p>
            <a className={styles.direct} href={current.href} onClick={finish}>{current.action} →</a>
          </div>
          {open&&step===0&&<GuideRecording category="Видеоприветствие" video/>}
          {open&&<GuideRecording key={step} category={"Аудиогид: "+current.audio}/>}
        </div>
      </div>
      <div className={styles.dots} aria-label="Этапы знакомства">{steps.map((item, i) => <button key={i} type="button" aria-label={item.tag} aria-current={i===step?"step":undefined} onClick={()=>change(i)} data-active={i === step}><span>{i===step?item.tag:i+1}</span></button>)}</div>
      <div className={styles.actions}>
        <button type="button" className={styles.skip} onClick={finish}>Пропустить</button>
        {step > 0 && <button type="button" className={styles.back} onClick={() => change(step - 1)}>← Назад</button>}
        <button type="button" className={styles.next} onClick={() => step === steps.length - 1 ? finish() : change(step + 1)}>
          {step === steps.length - 1 ? "На сайт" : "Далее"} →</button>
      </div>
    </div>
  </dialog>
}
