import type { ReactNode } from "react"

// Иллюстрации карточек: kind выбирается в админке. Файл public/img/<img> заменяет рисунок, если он есть.
export const ARTS = [
  { kind: "story", label: "Крест и дорога" }, { kind: "book", label: "Книга" }, { kind: "hands", label: "Руки" }, { kind: "spark", label: "Искра" },
  { kind: "heart", label: "Сердце" }, { kind: "cross", label: "Крест" }, { kind: "dove", label: "Голубь" }, { kind: "people", label: "Люди" },
  { kind: "sun", label: "Свет" }, { kind: "church", label: "Церковь" }, { kind: "chat", label: "Общение" },
] as const
export type ArtKind = (typeof ARTS)[number]["kind"]

const SVG: Record<string, ReactNode> = {
  story: (
    <svg viewBox="0 0 96 110" aria-hidden="true">
                <circle cx="48" cy="50" r="38" fill="#FBE6D8" />
                <path d="M6 100c10-26 26-40 42-40s34 14 42 40Z" fill="#B7A48C" />
                <path
                  d="M44 100c-12-8 10-14-2-24s20-10 14-20"
                  fill="none"
                  stroke="#FFF1E4"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <path d="M48 24v26M40 32h16" stroke="#7B5E45" strokeWidth="3.500" strokeLinecap="round" />
              </svg>
  ),
  book: (
    <svg viewBox="0 0 96 110" aria-hidden="true">
                <circle cx="48" cy="52" r="36" fill="#FBE6D8" />
                <g stroke="#F0B25E" strokeWidth="2.500" strokeLinecap="round">
                  <path d="M48 14v10M28 22l6 8M68 22l-6 8" />
                </g>
                <path
                  d="M10 50c14-4 28-2 38 6 10-8 24-10 38-6v40c-14-4-28-2-38 6-10-8-24-10-38-6Z"
                  fill="#FFF6E8"
                  stroke="#8A5A3A"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path d="M48 56v40" stroke="#8A5A3A" strokeWidth="3" />
                <g stroke="#E5B88A" strokeWidth="2" strokeLinecap="round">
                  <path d="M18 60c8-1 16 0 24 4M18 70c8-1 16 0 24 4M54 64c8-4 16-5 24-4M54 74c8-4 16-5 24-4" />
                </g>
              </svg>
  ),
  hands: (
    <svg viewBox="0 0 96 110" aria-hidden="true">
                <g fill="none" stroke="#8A5A3A" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M54 14 36 52c-3 6 3 10 8 6l8-10" fill="#FBD9C0" />
                  <path d="M12 98l22-34c4-6 12-6 14 0 2 4-2 6-6 8l18-4c6 0 6 8 0 10L38 90Z" fill="#F7CBAE" />
                </g>
                <g stroke="#C6724F" strokeWidth="2.500" strokeLinecap="round">
                  <path d="M70 44l8-4M72 62l9 2M20 34l8 6" />
                </g>
              </svg>
  ),
  heart: (
    <svg viewBox="0 0 96 110" aria-hidden="true">
      <circle cx="48" cy="52" r="38" fill="#FBE6D8" />
      <path d="M48 86C20 68 14 48 26 38c8-6 17-2 22 6 5-8 14-12 22-6 12 10 6 30-22 48Z" fill="#E7745A" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" />
      <path d="M30 47c2-5 6-7 10-6" fill="none" stroke="#FFF1E4" strokeWidth="3" strokeLinecap="round" />
    </svg>
  ),
  cross: (
    <svg viewBox="0 0 96 110" aria-hidden="true">
      <circle cx="48" cy="52" r="38" fill="#FBE6D8" />
      <g stroke="#F0B25E" strokeWidth="3" strokeLinecap="round"><path d="M48 8v8M22 20l5 6M74 20l-5 6" /></g>
      <path d="M43 24h10v22h20v10H53v34H43V56H23V46h20Z" fill="#B7A48C" stroke="#7B5E45" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  ),
  dove: (
    <svg viewBox="0 0 96 110" aria-hidden="true">
      <circle cx="48" cy="52" r="38" fill="#FBE6D8" />
      <path d="M16 74c4-12 14-20 28-20 2-10 8-16 16-16 4 0 8 2 10 6l-6 2c4 2 6 6 6 10-6-2-10 0-12 4-4 12-16 20-30 18-6-1-10-2-12-4Z" fill="#FFF6E8" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" />
      <path d="M38 58c-4-14 2-26 16-34-1 12-3 22-12 34Z" fill="#FFF6E8" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="63" cy="43" r="2" fill="#8A5A3A" />
      <path d="M70 41l9 3-9 4Z" fill="#F0B25E" stroke="#8A5A3A" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  ),
  people: (
    <svg viewBox="0 0 96 110" aria-hidden="true">
      <circle cx="48" cy="52" r="38" fill="#FBE6D8" />
      <g stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round">
        <path d="M14 92c0-14 7-22 16-22s16 8 16 22Z" fill="#E5B88A" />
        <path d="M50 92c0-14 7-22 16-22s16 8 16 22Z" fill="#E5B88A" />
        <circle cx="30" cy="54" r="9" fill="#F7CBAE" />
        <circle cx="66" cy="54" r="9" fill="#F7CBAE" />
        <path d="M30 92c0-16 8-26 18-26s18 10 18 26Z" fill="#FFF6E8" />
        <circle cx="48" cy="46" r="10" fill="#FBD9C0" />
      </g>
    </svg>
  ),
  sun: (
    <svg viewBox="0 0 96 110" aria-hidden="true">
      <circle cx="48" cy="52" r="38" fill="#FBE6D8" />
      <g stroke="#F0B25E" strokeWidth="3.500" strokeLinecap="round"><path d="M48 14v10M48 80v10M10 52h10M76 52h10M21 25l7 7M68 72l7 7M75 25l-7 7M28 72l-7 7" /></g>
      <circle cx="48" cy="52" r="17" fill="#F7C873" stroke="#8A5A3A" strokeWidth="3" />
    </svg>
  ),
  church: (
    <svg viewBox="0 0 96 110" aria-hidden="true">
      <circle cx="48" cy="52" r="38" fill="#FBE6D8" />
      <path d="M48 14v14M42 20h12" fill="none" stroke="#7B5E45" strokeWidth="3.500" strokeLinecap="round" />
      <path d="M24 90V58l24-18 24 18v32Z" fill="#FFF6E8" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" />
      <path d="M41 90V74a7 7 0 0 1 14 0v16" fill="#E5B88A" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="48" cy="56" r="4" fill="#F0B25E" stroke="#8A5A3A" strokeWidth="2" />
    </svg>
  ),
  chat: (
    <svg viewBox="0 0 96 110" aria-hidden="true">
      <circle cx="48" cy="52" r="38" fill="#FBE6D8" />
      <path d="M22 30h52a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H50L34 86V70H22a6 6 0 0 1-6-6V36a6 6 0 0 1 6-6Z" fill="#FFF6E8" stroke="#8A5A3A" strokeWidth="3" strokeLinejoin="round" />
      <g fill="#E7745A"><circle cx="34" cy="50" r="4" /><circle cx="48" cy="50" r="4" /><circle cx="62" cy="50" r="4" /></g>
    </svg>
  ),
  spark: (
    <svg viewBox="0 0 96 110" aria-hidden="true">
      <circle cx="48" cy="55" r="36" fill="#FBE6D8" />
      <path d="M48 28c1.4 10.200 6 14.800 16.200 16.200C54 45.600 49.400 50.200 48 60.400 46.600 50.200 42 45.600 31.800 44.200 42 42.800 46.600 38.200 48 28Z" fill="#E7745A" transform="translate(0 10)" />
    </svg>
  ),
}

const IMG: Record<string, [string, string]> = {
  story: ["story.png", "Холм с крестом и дорогой"],
  book: ["lessons.png", "Открытая книга — Библия"],
  hands: ["ministry.png", "Соединённые руки"],
}

export default function CardArt({ kind, img: own }: { kind: string; img?: string }) {
  if (own) return <div className="card__art"><img className="ok" src={own} alt="" loading="lazy" /></div>
  const img = IMG[kind]
  return (
    <div className="card__art">
      {SVG[kind] ?? SVG.spark}
      {img && <img src={`img/${img[0]}`} alt={img[1]} data-art loading="lazy" />}
    </div>
  )
}
