"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./SiteIntroduction.module.css"
import GuideRecording from "./GuideRecording"
import {beginReplay, cleanTourURL, isTourURL, stopReplay, TOUR_EVENT} from "./site-tour-replay.mjs"

const key = "christinyou-site-introduction-v1"
const steps = [
  { title:"Добро пожаловать!", text:"Я Даниил, и я рад познакомиться с тобой. Это пространство о жизни со Христом — истории, Писание, служение и живое общение.", image:1, tag:"Знакомство", href:"/about", action:"Познакомиться со мной", audio:"Знакомство", tone:"sage" },
  { title:"История, которая продолжается", text:"Пройди вместе со мной историю встречи с Иисусом. В свидетельствах я делюсь тем, как Господь вёл меня и исцелял моё сердце.", image:2, tag:"Мой путь", href:"/my-testimonies", action:"Читать истории", audio:"Истории", tone:"coral" },
  { title:"Открой Слово Божье", text:"Выбирай книгу и главу, сравнивай переводы, слушай Аудио-Библию и сохраняй стихи. Начать можно без регистрации.", image:4, tag:"Библия", href:"/account?view=bible", action:"Открыть Библию", audio:"Библиотека", tone:"blue" },
  { title:"Слово и молитва дня", text:"Начни день с небольшого отрывка Писания, размышления и молитвы. Сохрани стих, к которому захочешь вернуться.", image:2, tag:"Слово дня", href:"/word", action:"Читать Слово дня", audio:"Библиотека", tone:"sage" },
  { title:"Бросаю тебе дружеский вызов!", text:"Давай проверим знания Библии в викторине. Не бойся ошибаться: каждый ответ — повод узнать что-то новое.", image:5, tag:"Викторина", href:"/?quiz=open", action:"Пройти викторину", audio:"Библиотека", tone:"plum" },
  { title:"Учись в своём темпе", text:"В Академии жизни во Христе тебя ждут настоящие учебные программы, проверочные вопросы и отметки прогресса. Здесь не нужно доказывать свою ценность — исследуй Писание из любви.", image:5, tag:"Академия", href:"/account?view=school", action:"Посмотреть программу", audio:"Библиотека", tone:"plum" },
  { title:"Найди своё сообщество", text:"Читай размышления, оставляй вопросы, поддерживай молитвой. Если захочешь, создай профиль и поделись тем, что укрепляет других.", image:3, tag:"Общение", href:"/account?view=feed", action:"Открыть ленту", audio:"Сообщество", tone:"sage" },
  { title:"Помолимся друг за друга?", text:"Здесь можно поделиться молитвенной нуждой, поддержать другого человека и прочитать его историю. Выбирай, чем готов поделиться публично.", image:3, tag:"Молитва", href:"/questions#prayers", action:"Молитвенные нужды", audio:"Сообщество", tone:"coral" },
  { title:"Это твоё пространство", text:"Здесь можно вести закрытый дневник, сохранять материалы и управлять настройками приватности. А я всегда рядом — нажми на мой образ, когда захочешь подсказку.", image:0, tag:"Мой аккаунт", href:"/account", action:"Открыть моё пространство", audio:"Мой аккаунт", tone:"blue" },
] as const

export default function SiteIntroduction() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState(0)
  const [open, setOpen] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const [guided, setGuided] = useState(true)
  const opener = useRef<HTMLElement|null>(null)
  useEffect(() => {
    function launch(explicit: boolean, source?: HTMLElement) {
      opener.current = source || null
      try {
        stopReplay(sessionStorage)
        setGuided(explicit || localStorage.getItem("christinyou-guide-invites-v1") !== "off")
      } catch { setGuided(explicit) }
      window.dispatchEvent(new Event(TOUR_EVENT))
      setStep(0)
      setOpen(true)
      if (explicit) window.scrollTo({top:0, behavior:"instant"})
    }
    function consumeRequest() {
      const url = new URL(location.href)
      if (!isTourURL(url, location.origin)) return false
      history.replaceState(history.state, "", cleanTourURL(url))
      launch(true)
      return true
    }
    if (!consumeRequest()) {
      let seen = false
      try { seen = localStorage.getItem(key) === "seen" } catch {}
      if (!seen) launch(false)
    }
    // Same-page links otherwise go through the SPA router without a remount.
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element|null)?.closest("a")
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return
      if (!isTourURL(new URL(link.href, location.href), location.origin)) return
      event.preventDefault()
      launch(true, link)
    }
    const route = () => { consumeRequest() }
    document.addEventListener("click", click, true)
    window.addEventListener("popstate", route)
    window.addEventListener("hashchange", route)
    return () => {
      document.removeEventListener("click", click, true)
      window.removeEventListener("popstate", route)
      window.removeEventListener("hashchange", route)
    }
  }, [])
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) {
      el.showModal()
      el.scrollTop = 0
      heading.current?.focus({preventScroll:true})
    }
    if (!open && el.open) {
      el.close()
      opener.current?.focus({preventScroll:true})
      opener.current = null
    }
  }, [open])
  function finish(withInvitations = false) {
    try {
      localStorage.setItem(key, "seen")
      if (withInvitations && guided) beginReplay(sessionStorage)
      else stopReplay(sessionStorage)
    } catch {}
    window.dispatchEvent(new Event(TOUR_EVENT))
    setOpen(false)
  }
  function change(n: number) {
    setStep(Math.max(0, Math.min(steps.length - 1, n)))
    requestAnimationFrame(() => heading.current?.focus({preventScroll:true}))
  }
  const current = steps[step]
  return <dialog id="site-tour" ref={dialog} className={styles.dialog} aria-labelledby="tour-title" aria-describedby="tour-description"
    onCancel={e => { e.preventDefault(); finish() }} onClose={()=>setOpen(false)}
    onClick={e => { if (e.target === e.currentTarget) finish() }}>
    <div className={styles.inner}>
      <div className={styles.top}><span>Христос в тебе · Знакомство с сайтом</span><button type="button" onClick={()=>finish()} aria-label="Закрыть знакомство">×</button></div>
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
            <a className={styles.direct} href={current.href} onClick={()=>finish(true)}>{current.action} →</a>
          </div>
          {open&&step===0&&<GuideRecording category="Видеоприветствие" video/>}
          {open&&<GuideRecording key={step} category={"Аудиогид: "+current.audio}/>}
        </div>
      </div>
      <div className={styles.dots} aria-label="Этапы знакомства">{steps.map((item, i) => <button key={i} type="button" aria-label={item.tag} aria-current={i===step?"step":undefined} onClick={()=>change(i)} data-active={i === step}><span>{i===step?item.tag:i+1}</span></button>)}</div>
      <label className={styles.guided}><input type="checkbox" checked={guided} onChange={event=>setGuided(event.target.checked)}/> После экскурсии Даниил ещё несколько раз предложит занятие. Можно остановить подсказки в любой момент.</label>
      <div className={styles.actions}>
        <button type="button" className={styles.skip} onClick={()=>finish(true)}>Пропустить экскурсию</button>
        {step > 0 && <button type="button" className={styles.back} onClick={() => change(step - 1)}>← Назад</button>}
        <button type="button" className={styles.next} onClick={() => step === steps.length - 1 ? finish(true) : change(step + 1)}>
          {step === steps.length - 1 ? "На сайт" : "Далее"} →</button>
      </div>
    </div>
  </dialog>
}
