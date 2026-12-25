"use client"

import { useEffect, useRef } from "react"

const TABS = [["texts", "Тексты сайта", "/admin"], ["academy-review","Качество уроков","/admin?s=academy-review"], ["cards", "Блоки", "/admin?s=cards"], ["stories", "Истории", "/admin?s=stories"], ["sections", "Секции", "/admin?s=sections"], ["quizzes", "Викторины", "/admin?s=quizzes"], ["questions", "Вопросы", "/admin?s=questions"], ["community", "Обсуждения", "/admin?s=community"], ["support", "Техподдержка", "/admin?s=community#support-inbox"], ["books", "Книги", "/admin?s=books"], ["greeting", "Приветствие", "/admin?s=greeting"], ["posts", "Посты", "/admin?s=posts"], ["media", "Медиатека", "/media?manage=1"], ["sermons", "Проповеди", "/media?manage=1&mode=sermon"]]

export function AdminTabs({ tab, badges = {} }: { tab: string; badges?: Record<string, number> }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => { ref.current?.querySelector("[aria-current]")?.scrollIntoView({ inline: "center", block: "nearest" }) }, [tab])
  return (
    <nav className="adm-tabs" aria-label="Разделы админки" ref={ref}>
      {TABS.map(([k, label, href]) => <a key={k} href={href} aria-current={tab === k ? "page" : undefined}>{label}{badges[k] > 0 && <span className="adm-badge">{badges[k]}</span>}</a>)}
    </nav>
  )
}
