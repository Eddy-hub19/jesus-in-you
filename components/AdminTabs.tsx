"use client"

import { useEffect, useRef } from "react"

const TABS = [["texts", "Тексты сайта", "/admin"], ["cards", "Блоки", "/admin?s=cards"], ["ministry", "Фото служения", "/admin?s=ministry"], ["posts", "Посты", "/admin?s=posts"]]

export function AdminTabs({ tab }: { tab: string }) {
  const ref = useRef<HTMLElement>(null)
  // активная вкладка всегда видна в прокручиваемой строке
  useEffect(() => { ref.current?.querySelector("[aria-current]")?.scrollIntoView({ inline: "center", block: "nearest" }) }, [tab])
  return (
    <nav className="adm-tabs" aria-label="Разделы админки" ref={ref}>
      {TABS.map(([k, label, href]) => <a key={k} href={href} aria-current={tab === k ? "page" : undefined}>{label}</a>)}
    </nav>
  )
}
