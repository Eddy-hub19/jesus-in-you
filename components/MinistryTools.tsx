"use client"

import { useEffect, useRef, useState } from "react"

type Lang = "ru" | "uk" | "it" | "en"
type Saved = { href: string; title: string }
const KEY = "christinyou-ministry-saved-v1"
const labels = {
  ru: ["В избранное", "В избранном", "Поделиться", "Ссылка скопирована", "Скопируйте ссылку", "Удалить", "Пока ничего не сохранено", "Закрыть", "Открыть фото"],
  uk: ["В обране", "В обраному", "Поділитися", "Посилання скопійовано", "Скопіюйте посилання", "Видалити", "Поки нічого не збережено", "Закрити", "Відкрити фото"],
  it: ["Salva", "Salvato", "Condividi", "Link copiato", "Copia il link", "Rimuovi", "Nessun elemento salvato", "Chiudi", "Apri foto"],
  en: ["Save", "Saved", "Share", "Link copied", "Copy the link", "Remove", "Nothing saved yet", "Close", "Open photo"],
}
function read(): Saved[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) || "[]")
    if (!Array.isArray(value)) return []
    return value.filter((v): v is Saved => !!v && typeof v.title === "string" && typeof v.href === "string" && /^\/(?!\/)[^\s\\]*$/.test(v.href)).slice(0, 100)
  } catch { return [] }
}
function write(items: Saved[]) {
  try { localStorage.setItem(KEY, JSON.stringify(items.slice(0, 100))); window.dispatchEvent(new Event("ministry-saved-change")); return true } catch { return false }
}
function useSaved() {
  const [items, setItems] = useState<Saved[]>([])
  useEffect(() => {
    const update = () => setItems(read())
    update(); window.addEventListener("storage", update); window.addEventListener("ministry-saved-change", update)
    return () => { window.removeEventListener("storage", update); window.removeEventListener("ministry-saved-change", update) }
  }, [])
  return items
}
export function MaterialActions({ href, title, lang = "ru" }: { href: string; title: string; lang?: Lang }) {
  const t = labels[lang], items = useSaved(), active = items.some(i => i.href === href)
  const [message, setMessage] = useState("")
  const [fallback, setFallback] = useState("")
  function toggle() {
    const current = read()
    if (!write(active ? current.filter(i => i.href !== href) : [{ href, title: title.slice(0, 180) }, ...current])) setMessage("Не удалось сохранить в этом браузере")
    else setMessage("")
  }
  async function accountSave() {
    setMessage("");try { const {saveAccountBookmark}=await import("@/lib/member-client");if(await saveAccountBookmark({href,title}))setMessage("Материал сохранён в аккаунте");else setMessage("Войдите в личный аккаунт, чтобы синхронизировать избранное") }catch{setMessage("Не удалось сохранить в аккаунте")}
  }
  async function share() {
    const url = new URL(href, window.location.origin).href
    setMessage(""); setFallback("")
    if (navigator.share) {
      try { await navigator.share({ title, url }); return } catch (e) { if (e instanceof Error && e.name === "AbortError") return }
    }
    try { await navigator.clipboard.writeText(url); setMessage(t[3]) } catch { setFallback(url); setMessage(t[4]) }
  }
  return <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginTop: 12 }}>
    <button type="button" className="chip chip--sage" aria-pressed={active} onClick={toggle}>{active ? t[1] : t[0]}</button>
    {lang==="ru"&&<button type="button" className="chip" onClick={accountSave}>В аккаунт</button>}
    <button type="button" className="chip chip--sky" onClick={share}>{t[2]}</button>
    <span role="status" style={{ fontSize: 14 }}>{message}</span>
    {fallback && <input aria-label={t[4]} readOnly value={fallback} onFocus={e => e.currentTarget.select()} />}
  </div>
}
export function SavedMaterials({ lang = "ru" }: { lang?: Lang }) {
  const items = useSaved(), t = labels[lang]
  return items.length ? <ul className="hub-list">{items.map(i => <li key={i.href}>
    <a className="textlink" href={i.href}>{i.title}</a> <button type="button" className="chip" onClick={() => write(read().filter(x => x.href !== i.href))}>{t[5]}</button>
  </li>)}</ul> : <p>{t[6]}</p>
}
export function MinistryGallery({ photos, lang = "ru" }: { photos: { url: string; path: string }[]; lang?: Lang }) {
  const [selected, setSelected] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null), t = labels[lang]
  useEffect(() => { if (selected !== null && !dialog.current?.open) dialog.current?.showModal() }, [selected])
  return <><div className="hub-gallery">{photos.map((p, i) => <button type="button" key={p.path} onClick={() => setSelected(i)} aria-label={t[8] + " " + (i + 1)}>
    <img src={p.url} alt={t[8] + " " + (i + 1)} loading="lazy" />
  </button>)}</div>
  <dialog ref={dialog} onClose={() => setSelected(null)} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }} style={{ maxWidth: "min(94vw, 1000px)", maxHeight: "94vh", padding: 14, borderRadius: 18 }}>
    {selected !== null && photos[selected] && <><button type="button" className="chip" onClick={() => dialog.current?.close()}>{t[7]}</button>
      <img src={photos[selected].url} alt={t[8] + " " + (selected + 1)} style={{ display: "block", maxWidth: "100%", maxHeight: "75vh", marginTop: 12, objectFit: "contain" }} /></>}
  </dialog></>
}
