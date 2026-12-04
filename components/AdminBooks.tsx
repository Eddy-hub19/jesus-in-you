"use client"

import { useState } from "react"
import { saveBooks, signBookUploads } from "@/app/admin/actions"
import { MAX_BOOKS, MAX_BOOK_BYTES, MAX_BOOK_MB, type Book } from "@/lib/book-types"
import { compressBook } from "@/lib/compress-book"
import { readBookMeta } from "@/lib/book-meta"

// Файл в слоте формата: уже сохранённый (path) или выбранный, но ещё не загруженный (file).
type Slot = { file?: File; path?: string; name: string; size: number }
type Fmt = "pdf" | "epub"
const FMTS: Fmt[] = ["pdf", "epub"]
// Книга в редакторе: до двух файлов (PDF и EPUB) и обложка.
type B = {
  k: number; id?: string; title: string; author: string; description: string
  slots: Partial<Record<Fmt, Slot>>
  cover?: File; coverPath?: string; coverUrl?: string; coverPreview?: string
}
let seq = 0
const mb = (n: number) => (n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0).replace(".", ",") + " МБ"
const toB = (b: Book): B => ({
  k: ++seq, id: b.id, title: b.title, author: b.author, description: b.description,
  slots: Object.fromEntries(b.files.map((f) => [f.format, { path: f.path, name: `${b.title}.${f.format}`, size: f.size }])),
  coverPath: b.cover?.path, coverUrl: b.cover?.url,
})
const hasFile = (b: B) => FMTS.some((f) => b.slots[f])
const IMG = ["image/jpeg", "image/png", "image/webp"]

/** PUT в подписанную ссылку Storage с прогрессом (fetch не умеет показывать ход загрузки больших файлов). */
function put(url: string, file: File, onProgress: (p: number) => void): Promise<boolean> {
  return new Promise((ok) => {
    const x = new XMLHttpRequest()
    const body = new FormData()
    body.append("cacheControl", "31536000")
    body.append("", file)
    x.open("PUT", url)
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
    x.onload = () => ok(x.status >= 200 && x.status < 300)
    x.onerror = () => ok(false)
    x.send(body)
  })
}

/** Обложку уменьшаем до 900×1350 и пережимаем в webp: быстро грузится и на сайте, и в админке. */
async function shrinkCover(f: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(f)
    const k = Math.min(1, 900 / bmp.width, 1350 / bmp.height)
    const c = document.createElement("canvas")
    c.width = Math.round(bmp.width * k)
    c.height = Math.round(bmp.height * k)
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height)
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/webp", 0.86))
    return blob && blob.size < f.size ? new File([blob], f.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" }) : f
  } catch { return f }
}

export function BooksEditor({ initial }: { initial: Book[] }) {
  const [list, setList] = useState<B[]>(() => initial.map(toB))
  const [sel, setSel] = useState<number | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [prog, setProg] = useState("")
  const set = (i: number, patch: Partial<B>) => setList((a) => a.map((b, x) => (x === i ? { ...b, ...patch } : b)))
  const err = (t: string) => setMsg({ ok: false, t })

  async function save() {
    setBusy(true)
    setMsg(null)
    setProg("")
    try {
      for (const b of list) {
        if (!b.title.trim()) return err("У каждой книги должно быть название.")
        if (!hasFile(b)) return err(`У книги «${b.title}» не выбран ни один файл.`)
      }
      const next = [...list]
      for (const [i, b] of next.entries()) {
        const jobs: { kind: "file" | "cover"; fmt?: Fmt; f: File }[] = [
          ...FMTS.flatMap((fmt) => (b.slots[fmt]?.file ? [{ kind: "file" as const, fmt, f: b.slots[fmt]!.file! }] : [])),
          ...(b.cover ? [{ kind: "cover" as const, f: b.cover }] : []),
        ]
        if (!jobs.length) continue
        const r = await signBookUploads(jobs.map((j) => ({ kind: j.kind, name: j.f.name, type: j.f.type, size: j.f.size })))
        if (!r.items) return err(r.msg ?? "Ошибка загрузки.")
        let cur = next[i]
        for (const [n, j] of jobs.entries()) {
          const ok = await put(r.items[n].url, j.f, (p) => setProg(`Загружаю «${b.title}»${j.fmt ? ` (${j.fmt.toUpperCase()})` : ""}: ${Math.round(p * 100)}%`))
          if (!ok) return err(`Не удалось загрузить ${j.kind === "cover" ? "обложку" : `файл ${j.fmt!.toUpperCase()}`} «${b.title}». Попробуйте ещё раз.`)
          cur = j.fmt ? { ...cur, slots: { ...cur.slots, [j.fmt]: { ...cur.slots[j.fmt]!, path: r.items[n].path, file: undefined } } } : { ...cur, coverPath: r.items[n].path, cover: undefined }
        }
        next[i] = cur
        setList([...next])
      }
      setProg("")
      const r = await saveBooks(next.map((b) => ({ id: b.id, title: b.title, author: b.author, description: b.description, files: FMTS.flatMap((f) => (b.slots[f]?.path ? [{ path: b.slots[f]!.path!, size: b.slots[f]!.size }] : [])), coverPath: b.coverPath })))
      if (r.books) { setList(r.books.map(toB)); setSel(null) }
      setMsg({ ok: !!r.ok, t: r.msg ?? "" })
    } catch {
      err("Ошибка сети. Попробуйте ещё раз.")
    } finally {
      setBusy(false)
      setProg("")
    }
  }

  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= list.length) return
    const a = [...list]
    ;[a[i], a[j]] = [a[j], a[i]]
    setList(a)
  }
  const b = sel !== null ? list[sel] : null

  return (
    <form className="adm-form" onSubmit={(e) => { e.preventDefault(); save() }}>
      {b === null || sel === null ? (
        <section className="adm-sec">
          <h2>Книги</h2>
          <p className="adm-hint">Тут добавляем книги на страницу «Книги»: файл PDF и/или EPUB, обложку и описание. Посетители нажмут на книгу и смогут читать её прямо на сайте, а скачать смогут в том формате, который выберут. Не забудь нажать «Сохранить» внизу.</p>
          <ul className="adm-list">
            {list.map((x, i) => (
              <li className="adm-row" key={x.k}>
                {(x.coverPreview ?? x.coverUrl) ? <img className="adm-book__thumb" style={{ width: 44, height: 64, flex: "none" }} src={x.coverPreview ?? x.coverUrl} alt="" /> : <span className="adm-book__thumb adm-book__thumb--none" aria-hidden="true">📖</span>}
                <div className="adm-row__main" role="button" tabIndex={0} style={{ cursor: "pointer" }} onClick={() => setSel(i)} onKeyDown={(e) => { if (e.key === "Enter") setSel(i) }}>
                  <b>{x.title || "Без названия"}</b>
                  <small>{x.author ? `${x.author} · ` : ""}{hasFile(x) ? FMTS.filter((f) => x.slots[f]).map((f) => `${f.toUpperCase()} ${mb(x.slots[f]!.size)}`).join(" · ") : "файл не выбран"}</small>
                </div>
                <div className="adm-row__act">
                  <button type="button" aria-label="Выше" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                  <button type="button" aria-label="Ниже" disabled={i === list.length - 1} onClick={() => move(i, 1)}>↓</button>
                  <button type="button" onClick={() => setSel(i)}>Изменить</button>
                </div>
              </li>
            ))}
          </ul>
          {!list.length && <p className="adm-hint">Пока нет ни одной книги.</p>}
          {list.length < MAX_BOOKS && (
            <button type="button" className="btn btn--outline" onClick={() => { setList((a) => [...a, { k: ++seq, title: "", author: "", description: "", slots: {} }]); setSel(list.length) }}>+ Добавить книгу</button>
          )}
        </section>
      ) : (
        <section className="adm-sec">
          <div className="adm-edit-head">
            <button type="button" className="textlink" onClick={() => setSel(null)}>← Все книги</button>
            <button type="button" className="textlink adm-danger" onClick={() => { if (confirm("Удалить эту книгу?")) { setList((a) => a.filter((_, x) => x !== sel)); setSel(null) } }}>Удалить книгу</button>
          </div>
          <h2>Книга {sel + 1}</h2>
          <div className="adm-field">
            <span className="adm-field__t">Файлы книги <small>можно загрузить оба формата: читатель сам выберет, какой скачать</small></span>
            <div className="adm-files">
              {FMTS.map((fmt) => {
                const sl = b.slots[fmt]
                return (
                  <div className="adm-file" key={fmt}>
                    <span className="adm-file__fmt">{fmt.toUpperCase()}</span>
                    <span className="adm-file__name">{sl ? <><b>{sl.name}</b> · {mb(sl.size)}</> : "не загружен"}</span>
                    <label className="btn btn--outline" style={{ cursor: "pointer" }}>
                      {sl ? "Заменить" : "Выбрать файл"}
                      <input type="file" hidden disabled={busy} accept={fmt === "pdf" ? ".pdf,application/pdf" : ".epub,application/epub+zip"} onChange={async (e) => {
                        const raw = e.target.files?.[0]
                        e.target.value = ""
                        if (!raw) return
                        if (!new RegExp(`\\.${fmt}$`, "i").test(raw.name)) return err(`Сюда нужен файл ${fmt.toUpperCase()}.`)
                        setMsg(null)
                        setBusy(true)
                        try {
                          // тяжёлые книги сжимаются сами, лёгкие остаются как есть
                          // название, автор, описание и обложка подтягиваются из самого файла (только в пустые поля)
                          setProg("Читаю данные книги…")
                          const meta = await readBookMeta(raw)
                          const cover = meta.cover && !b.coverUrl && !b.coverPreview ? await shrinkCover(meta.cover) : undefined
                          const f = await compressBook(raw, MAX_BOOK_BYTES, setProg)
                          if (f.size > MAX_BOOK_BYTES) return err(`Файл весит ${mb(f.size)}, это слишком много даже после сжатия (максимум ${MAX_BOOK_MB} МБ).`)
                          const got: string[] = []
                          setList((a) => a.map((x, i) => {
                            if (i !== sel) return x
                            const n: B = { ...x, slots: { ...x.slots, [fmt]: { file: f, name: raw.name, size: f.size } } }
                            if (!x.title.trim()) n.title = meta.title || raw.name.replace(/\.\w+$/, "")
                            if (!x.author.trim() && meta.author) n.author = meta.author.slice(0, 120)
                            if (!x.description.trim() && meta.description) n.description = meta.description.slice(0, 8000)
                            if (cover) { n.cover = cover; n.coverPreview = URL.createObjectURL(cover) }
                            return n
                          }))
                          if (!b.title.trim() && meta.title) got.push("название")
                          if (!b.author.trim() && meta.author) got.push("автор")
                          if (!b.description.trim() && meta.description) got.push("описание")
                          if (cover) got.push("обложка")
                          const note = [f.size < raw.size ? `Файл сжат: ${mb(raw.size)} → ${mb(f.size)}.` : "", got.length ? `Подтянули из файла: ${got.join(", ")}.` : ""].filter(Boolean).join(" ")
                          if (note) setMsg({ ok: true, t: note })
                        } catch {
                          err("Не удалось подготовить файл. Попробуйте другой.")
                        } finally {
                          setBusy(false)
                          setProg("")
                        }
                      }} />
                    </label>
                    {sl && <button type="button" className="btn btn--outline adm-btn-danger" onClick={() => set(sel, { slots: { ...b.slots, [fmt]: undefined } })}>Убрать</button>}
                  </div>
                )
              })}
            </div>
          </div>
          <label>Название
            <input value={b.title} maxLength={160} onChange={(e) => set(sel, { title: e.target.value })} />
          </label>
          <label>Автор <small>необязательно</small>
            <input value={b.author} maxLength={120} onChange={(e) => set(sel, { author: e.target.value })} />
          </label>
          <label>Описание
            <textarea rows={6} maxLength={8000} value={b.description} onChange={(e) => set(sel, { description: e.target.value })} />
          </label>

          <div className="adm-field">
            <span className="adm-field__t">Обложка <small>jpeg, png или webp, сожмётся сама</small></span>
            <div className="adm-art-row">
              {(b.coverPreview ?? b.coverUrl) ? <img className="adm-book__cover" style={{ width: 96, height: 140, maxWidth: 96, flex: "none" }} src={b.coverPreview ?? b.coverUrl} alt="Обложка" /> : <span className="adm-book__cover adm-book__thumb--none" aria-hidden="true">📖</span>}
              <div className="adm-art-ctl">
                <label className="btn btn--outline" style={{ cursor: "pointer", alignSelf: "flex-start" }}>
                  {b.coverUrl || b.coverPreview ? "Заменить обложку" : "Выбрать обложку"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={async (e) => {
                    const raw = e.target.files?.[0]
                    e.target.value = ""
                    if (!raw) return
                    if (!IMG.includes(raw.type)) return err("Обложка: допустимы только jpeg, png и webp.")
                    if (raw.size > 25 * 1024 * 1024) return err("Обложка слишком большая.")
                    const f = await shrinkCover(raw)
                    set(sel, { cover: f, coverPreview: URL.createObjectURL(f) })
                  }} />
                </label>
                {(b.coverUrl || b.coverPreview) && <button type="button" className="btn btn--outline adm-btn-danger" onClick={() => set(sel, { cover: undefined, coverPath: undefined, coverUrl: undefined, coverPreview: undefined })}>Убрать обложку</button>}
              </div>
            </div>
          </div>

        </section>
      )}
      <div className="adm__bar">
        <button className="btn btn--accent" disabled={busy}>{busy ? "Сохраняю…" : "Сохранить"}</button>
        {(prog || msg) && <span className={!prog && msg && !msg.ok ? "adm__msg adm__msg--err" : "adm__msg"} role="status">{prog || msg?.t}</span>}
      </div>
    </form>
  )
}
