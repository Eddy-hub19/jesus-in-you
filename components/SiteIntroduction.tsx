"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./SiteIntroduction.module.css"
import GuideRecording from "./GuideRecording"

const key = "christinyou-site-introduction-v1"
const steps = [
  { title: "Добро пожаловать", text: "Это личный сайт Даниила «Христос в тебе». Здесь я делюсь своей историей, служением, книгами и размышлениями о жизни со Христом.", image: 1, tag: "Знакомство" },
  { title: "Моя история", text: "Узнай, как начался мой путь со Христом. Здесь собраны мои свидетельства и истории о жизни с Богом.", image: 0, tag: "Личный путь" },
  { title: "Служение и материалы", text: "Открой фотографии встреч, записи проповедей, книги и статьи. Выбирай то, что хочется прочитать, посмотреть или послушать.", image: 2, tag: "Материалы" },
  { title: "Остаёмся на связи", text: "На сайте можно задать вопрос, поделиться свидетельством или попросить о молитве. Знакомство можно включить снова внизу страницы.", image: 1, tag: "Связь" },
]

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
  function finish() {
    try { localStorage.setItem(key, "seen") } catch {}
    setOpen(false)
  }
  function change(n: number) {
    setStep(Math.max(0, Math.min(steps.length - 1, n)))
    requestAnimationFrame(() => heading.current?.focus())
  }
  const current = steps[step]
  return <dialog id="site-tour" ref={dialog} className={styles.dialog} aria-labelledby="tour-title" aria-describedby="tour-description"
    onCancel={e => { e.preventDefault(); finish() }} onClose={finish}
    onClick={e => { if (e.target === e.currentTarget) finish() }}>
    <div className={styles.inner}>
      <div className={styles.top}><span>Христос в тебе · Знакомство</span><button type="button" onClick={finish} aria-label="Закрыть знакомство">×</button></div>
      <div className={styles.art} data-step={step} aria-hidden="true">
        <span className={styles.rings}/><span className={styles.spark}>✦</span>
        <img key={current.image} src={`/img/daniil-white-${current.image}.webp`} alt="" width="210" height="210"/>
      </div>
      <div className={styles.copy}>
        <p className={styles.tag}>{current.tag} · {step + 1} из {steps.length}</p>
        <h2 id="tour-title" ref={heading} tabIndex={-1}>{current.title}</h2>
        <p id="tour-description">{current.text}</p>
      </div>
      {open&&step===0&&<GuideRecording category="Видеоприветствие" video/>}
      {open&&<GuideRecording key={step} category={["Аудиогид: Знакомство","Аудиогид: Истории","Аудиогид: Библиотека","Аудиогид: Сообщество"][step]}/>}
      <div className={styles.dots} aria-hidden="true">{steps.map((_, i) => <span key={i} data-active={i === step}/>)}</div>
      <div className={styles.actions}>
        <button type="button" className={styles.skip} onClick={finish}>Пропустить</button>
        {step > 0 && <button type="button" className={styles.back} onClick={() => change(step - 1)}>← Назад</button>}
        <button type="button" className={styles.next} onClick={() => step === steps.length - 1 ? finish() : change(step + 1)}>
          {step === steps.length - 1 ? "На сайт" : "Далее"} →</button>
      </div>
    </div>
  </dialog>
}
