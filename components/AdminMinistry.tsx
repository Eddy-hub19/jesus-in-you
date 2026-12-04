"use client"

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react"
import { saveMinistryPhotos, signUploads } from "@/app/admin/actions"
import type { Photo } from "@/lib/cards"

// Коллаж: сетка 6 колонок, как на сайте. c × r — размер плитки в ячейках. Порядок = порядок в массиве.
type It = { k: number; path?: string; url?: string; file?: File; preview?: string; c: number; r: number }
const TYPES = ["image/jpeg", "image/png", "image/webp"]
const GAP = 4
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
let seq = 0

export type PhotosApi = { save: () => Promise<{ ok: boolean; msg?: string }> }

/** Коллаж фото блока «Служение». Встраивается в раздел «Служение» текстов; сохранение вызывает родитель через ref.save(). */
export function MinistryPhotos({ initial, onDirty, ref }: { initial: Photo[]; onDirty?: (d: boolean) => void; ref?: Ref<PhotosApi> }) {
  const [items, setItems] = useState<It[]>(() => initial.map((p) => ({ k: ++seq, ...p })))
  const [msg, setMsg] = useState<string | null>(null)
  const [base, setBase] = useState(() => JSON.stringify(initial.map((p) => [p.path, p.c, p.r])))
  const [drag, setDrag] = useState<{ from: number; x: number; y: number; over: number } | null>(null)
  const dragRef = useRef<typeof drag>(null)
  const grid = useRef<HTMLDivElement>(null)
  const fail = (t: string) => { setMsg(t); return { ok: false as const, msg: t } }
  const src = (it: It) => it.preview ?? it.url
  const key = (a: It[]) => JSON.stringify(a.map((i) => [i.path ?? "new" + i.k, i.c, i.r]))
  const dirty = items.some((i) => i.file) || key(items) !== base
  useEffect(() => { onDirty?.(dirty) }, [dirty]) // eslint-disable-line react-hooks/exhaustive-deps

  const step = () => ((grid.current!.clientWidth - 5 * GAP) / 6) + GAP // ширина (и высота) ячейки с зазором

  /** Перетаскивание за ⠿: плитка встаёт на место той, над которой отпустили. */
  function startDrag(e: React.PointerEvent, i: number) {
    e.preventDefault()
    const set = (d: typeof drag) => { dragRef.current = d; setDrag(d) }
    set({ from: i, x: e.clientX, y: e.clientY, over: i })
    const move = (ev: PointerEvent) => {
      const el = document.elementsFromPoint(ev.clientX, ev.clientY).find((n) => n instanceof HTMLElement && n.dataset.idx !== undefined) as HTMLElement | undefined
      set({ from: i, x: ev.clientX, y: ev.clientY, over: el ? Number(el.dataset.idx) : dragRef.current?.over ?? i })
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      const d = dragRef.current
      if (d && d.over !== d.from) setItems((a) => { const n = [...a]; const [m] = n.splice(d.from, 1); n.splice(d.over, 0, m); return n })
      set(null)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  /** Размер за уголок ◢: шаг в ячейку, не меньше 2×2 и не за правый край сетки. */
  function startResize(e: React.PointerEvent, i: number) {
    e.preventDefault()
    const tile = (e.currentTarget as HTMLElement).closest(".mtile") as HTMLElement
    const { c: c0, r: r0 } = items[i]
    const x0 = e.clientX, y0 = e.clientY
    const move = (ev: PointerEvent) => {
      const st = step()
      const startCol = Math.round((tile.getBoundingClientRect().left - grid.current!.getBoundingClientRect().left) / st)
      const maxC = Math.max(2, 6 - startCol)
      const c = clamp(c0 + Math.round((ev.clientX - x0) / st), 2, maxC)
      const r = clamp(r0 + Math.round((ev.clientY - y0) / st), 2, 6)
      setItems((a) => a.map((it, x) => (x === i && (it.c !== c || it.r !== r) ? { ...it, c, r } : it)))
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  function add(list: FileList | null) {
    const files = [...(list ?? [])]
    if (!files.length) return
    if (items.length + files.length > 10) return fail("Не больше 10 фото.")
    for (const f of files) {
      if (!TYPES.includes(f.type)) return fail("Допустимы только jpeg, png и webp.")
      if (f.size > 5 * 1024 * 1024) return fail(`«${f.name}» больше 5 МБ.`)
    }
    setMsg(null)
    setItems((a) => [...a, ...files.map((file, n) => ({ k: ++seq, file, preview: URL.createObjectURL(file), c: a.length + n === 0 ? 6 : 3, r: a.length + n === 0 ? 6 : 3 }))])
  }

  async function save(): Promise<{ ok: boolean; msg?: string }> {
    if (!dirty) return { ok: true }
    setMsg(null)
    try {
      const next = [...items]
      const fresh = next.filter((i) => i.file)
      if (fresh.length) {
        const r = await signUploads(fresh.map((i) => ({ type: i.file!.type, size: i.file!.size })), "ministry")
        if (!r.items) return fail(r.msg ?? "Ошибка загрузки фото.")
        for (const [n, it] of fresh.entries()) {
          const body = new FormData()
          body.append("cacheControl", "3600")
          body.append("", it.file!)
          const res = await fetch(r.items[n].url, { method: "PUT", body })
          if (!res.ok) return fail("Не удалось загрузить фото. Попробуйте ещё раз.")
          it.path = r.items[n].path
          it.file = undefined
        }
        setItems(next)
      }
      const r = await saveMinistryPhotos(next.map((i) => ({ path: i.path!, c: i.c, r: i.r })))
      if (!r.ok) return fail(r.msg ?? "Не удалось сохранить фото.")
      setBase(key(next))
      return { ok: true }
    } catch {
      return fail("Ошибка сети при сохранении фото. Попробуйте ещё раз.")
    }
  }
  useImperativeHandle(ref, () => ({ save }))

  return (
    <div className="adm-field">
      <span className="adm-field__t">Фото блока</span>
      <p className="adm-hint">Добавляй, брат, фото (jpeg, png, webp, до 5 МБ, до 10 штук). Тяни <b>⠿</b>, чтобы переставить, и <b>◢</b> в углу, чтобы изменить размер. Без фото блок остаётся без картинки.</p>
      {items.length === 0 && <p className="adm-hint">Пока нет фото.</p>}
      <div className="ministry__gal adm-gal">
        <div className="ministry__gallery" ref={grid}>
          {items.map((it, i) => (
            <div
              key={it.k}
              data-idx={i}
              className={`mtile${drag?.from === i ? " mtile--drag" : ""}${drag && drag.over === i && drag.from !== i ? " mtile--over" : ""}`}
              style={{ gridColumn: `span ${it.c}`, gridRow: `span ${it.r}` }}
            >
              <img src={src(it)} alt="" draggable={false} />
              <button type="button" className="mtile__b mtile__h" onPointerDown={(e) => startDrag(e, i)} aria-label="Перетащить фото">⠿</button>
              <button type="button" className="mtile__b mtile__x" onClick={() => setItems((a) => a.filter((_, x) => x !== i))} aria-label="Убрать фото">✕</button>
              <button type="button" className="mtile__b mtile__r" onPointerDown={(e) => startResize(e, i)} aria-label="Изменить размер">◢</button>
              <span className="mtile__s">{it.c}×{it.r}</span>
            </div>
          ))}
        </div>
      </div>
      {drag && src(items[drag.from]) && <div className="mghost" style={{ left: drag.x, top: drag.y }}><img src={src(items[drag.from])} alt="" /></div>}
      <div className="adm-add">
        <label className="btn btn--outline" style={{ cursor: "pointer" }}>
          + Фото ({items.length}/10)
          <input type="file" accept={TYPES.join(",")} multiple hidden disabled={items.length >= 10} onChange={(e) => { add(e.target.files); e.target.value = "" }} />
        </label>
      </div>
      {msg && <span className="adm__msg adm__msg--err" role="alert">{msg}</span>}
    </div>
  )
}
