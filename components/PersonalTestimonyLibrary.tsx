"use client"

import { useState } from "react"
import { RoundArt, blogArt } from "@/components/CardArt"

type Entry = { title: string; category: string; paragraphs: string[] }
const categories = ["Все истории", "Призвание и служение", "Божья любовь и исцеление"]

export default function PersonalTestimonyLibrary({ entries }: { entries: Entry[] }) {
  const [category, setCategory] = useState(categories[0])
  const visible = category === categories[0] ? entries : entries.filter(entry => entry.category === category)
  return <>
    <div role="group" aria-label="Фильтр свидетельств" className="chips" style={{ margin: "18px 0 22px" }}>
      {categories.map(item => <button key={item} type="button" className={category === item ? "chip chip--sage" : "chip"} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
    </div>
    <p role="status" aria-live="polite">Историй: {visible.length}</p>
    <div style={{ display: "grid", gap: 20 }}>{visible.map(({ title, paragraphs }) => <article className="story__card story__card--sage" key={title} style={{ padding: 24 }}><div style={{ display: "flex", alignItems: "center", gap: 14 }}><RoundArt kind={blogArt(title)} size={56}/><h2>{title}</h2></div>{paragraphs.map(p => <p key={p}>{p}</p>)}</article>)}</div>
  </>
}
