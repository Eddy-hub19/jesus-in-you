"use client"

import { useCallback, useEffect, useId, useRef, useState } from "react"
import type { Book } from "@/lib/book-types"
import DownloadMenu from "./DownloadMenu"

// Небольшая читалка в стиле сайта: PDF (pdf.js) и EPUB (разбираем сами через jszip, без iframe, поэтому работает при строгом CSP).
const saved = (id: string) => { try { return JSON.parse(localStorage.getItem(`book:${id}`) ?? "{}") as { p?: number; z?: number; t?: number; ts?: number } } catch { return {} } }
const keep = (id: string, patch: object) => { try { localStorage.setItem(`book:${id}`, JSON.stringify({ ...saved(id), ...patch })) } catch {} }

export default function BookReader({ book, onClose }: { book: Book; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null)
  // если есть оба формата, по умолчанию открываем EPUB (текст подстраивается под экран), переключатель в шапке
  const [fmt, setFmt] = useState<"pdf" | "epub">(() => (book.files.some((f) => f.format === "epub") ? "epub" : "pdf"))
  const file = book.files.find((f) => f.format === fmt) ?? book.files[0]
  useEffect(() => {
    const d = dlg.current
    if (d && !d.open) d.showModal()
    document.documentElement.style.overflow = "hidden"
    return () => { document.documentElement.style.overflow = "" }
  }, [])
  const view = { id: `${book.id}:${file.format}`, url: file.url }
  return (
    <dialog ref={dlg} className="rd" aria-label={`Читалка: ${book.title}`} onClose={onClose} onCancel={(e) => { e.preventDefault(); onClose() }}>
      <div className="rd__bar">
        <div className="rd__t"><b>{book.title}</b>{book.author && <small>{book.author}</small>}</div>
        {book.files.length > 1 && (
          <div className="rd__seg" role="group" aria-label="Формат для чтения">
            {book.files.map((f) => <button key={f.format} type="button" aria-pressed={f.format === file.format} onClick={() => setFmt(f.format)}>{f.format.toUpperCase()}</button>)}
          </div>
        )}
        <DownloadMenu book={book} className="rd__btn" up={false} />
        <button type="button" className="rd__btn rd__x" onClick={onClose} aria-label="Закрыть читалку">✕</button>
      </div>
      {file.format === "pdf" ? <PdfView key={view.id} {...view} /> : <EpubView key={view.id} {...view} />}
    </dialog>
  )
}

/* ---------------- PDF ---------------- */
/** Собирает текст страницы PDF в абзацы: строки по координате Y, новый абзац по красной строке или увеличенному интервалу. */
async function pageParagraphs(pg: import("pdfjs-dist").PDFPageProxy): Promise<string[]> {
  const tc = await pg.getTextContent()
  type Ln = { y: number; x: number; h: number; s: string }
  const lines: Ln[] = []
  for (const it of tc.items) {
    if (!("str" in it) || !it.str) continue
    const y = it.transform[5], x = it.transform[4], h = it.height || Math.abs(it.transform[3]) || 10
    const last = lines[lines.length - 1]
    if (last && Math.abs(last.y - y) < h * 0.5) last.s += it.str
    else lines.push({ y, x, h, s: it.str })
  }
  const rows = lines.map((l) => ({ ...l, s: l.s.replace(/\s+/g, " ").trim() })).filter((l) => l.s)
  if (!rows.length) return []
  const gaps = rows.slice(1).map((l, i) => Math.abs(rows[i].y - l.y)).sort((a, b) => a - b)
  const med = gaps[Math.floor(gaps.length / 2)] || rows[0].h * 1.2
  const left = Math.min(...rows.map((l) => l.x))
  const out: string[] = []
  let cur = ""
  rows.forEach((l, i) => {
    const newPara = i === 0 || Math.abs(rows[i - 1].y - l.y) > med * 1.35 || l.x > left + l.h * 1.2
    if (newPara) { if (cur) out.push(cur); cur = l.s }
    else if (/[-\u00AD]$/.test(cur) && /^[a-zа-яё]/i.test(l.s)) cur = cur.replace(/[-\u00AD]$/, "") + l.s // перенос слова
    else cur += " " + l.s
  })
  if (cur) out.push(cur)
  return out
}

function PdfView({ id, url }: { id: string; url: string }) {
  const [doc, setDoc] = useState<import("pdfjs-dist").PDFDocumentProxy | null>(null)
  const [page, setPage] = useState(() => saved(id).p ?? 1)
  const [err, setErr] = useState("")
  const [tsize, setTsize] = useState(() => saved(id).ts ?? 1)
  const [paras, setParas] = useState<string[] | null>(null)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const touch = useRef(0)

  useEffect(() => {
    let dead = false
    let task: import("pdfjs-dist").PDFDocumentLoadingTask | null = null
    ;(async () => {
      try {
        const pdf = await import("pdfjs-dist")
        pdf.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs"
        task = pdf.getDocument({ url: url })
        const d = await task.promise
        if (dead) return
        setDoc(d)
        setPage((p) => Math.min(Math.max(1, p), d.numPages))
      } catch {
        if (!dead) setErr("Не удалось открыть книгу. Попробуйте скачать файл.")
      }
    })()
    return () => { dead = true; task?.destroy() }
  }, [url])

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(() => setBox({ w: Math.round(el.clientWidth), h: Math.round(el.clientHeight) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!doc || !paras || paras.length || !box.w || !box.h || !canvas.current) return
    let task: import("pdfjs-dist").RenderTask | undefined
    let dead = false
    ;(async () => {
      try {
        const pg = await doc.getPage(page)
        if (dead || !canvas.current) return
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5)
        const base = pg.getViewport({ scale: 1 })
        // «по размеру»: страница целиком помещается и по ширине, и по высоте окна
        const fit = Math.min((box.w - 24) / base.width, (box.h - 24) / base.height)
        const scale = fit * tsize
        const vp = pg.getViewport({ scale: scale * dpr })
        const c = canvas.current
        c.width = Math.floor(vp.width)
        c.height = Math.floor(vp.height)
        c.style.width = `${vp.width / dpr}px`
        task = pg.render({ canvas: c, viewport: vp })
        await task.promise
      } catch { /* отменённый рендер при листании: это нормально */ }
    })()
    return () => { dead = true; task?.cancel() }
  }, [doc, page, box, tsize, paras])

  useEffect(() => {
    if (!doc) return
    let dead = false
    setParas(null)
    doc.getPage(page).then(async (pg) => { const t = await pageParagraphs(pg); if (!dead) setParas(t); wrap.current?.scrollTo({ top: 0 }) }).catch(() => !dead && setParas([]))
    return () => { dead = true }
  }, [doc, page])

  const total = doc?.numPages ?? 0
  const go = useCallback((n: number) => {
    if (!total) return
    const p = Math.min(total, Math.max(1, n))
    setPage(p)
    keep(id, { p })
    wrap.current?.scrollTo({ top: 0 })
  }, [total, id])
  const ts = (d: number) => setTsize((z) => { const n = Math.min(2, Math.max(0.8, Math.round((z + d) * 10) / 10)); keep(id, { ts: n }); return n })

  return (
    <>
      <div
        className={`rd__body ${paras?.length ? "rd__body--epub" : "rd__body--pdf"}`} ref={wrap} tabIndex={0}
        onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "PageDown") go(page + 1); if (e.key === "ArrowLeft" || e.key === "PageUp") go(page - 1) }}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 70) go(page + (dx < 0 ? 1 : -1)) }}
      >
        {err ? <p className="rd__msg">{err}</p> : !doc || paras === null ? <p className="rd__msg">Открываю книгу…</p> : paras.length ? (
          <article className="rd__text prose rd__text--pdf" style={{ fontSize: `${18 * tsize}px` }}>{paras.map((t, i) => <p key={i}>{t}</p>)}</article>
        ) : <canvas ref={canvas} className="rd__canvas" aria-label={`Страница ${page} из ${total}`} />}
      </div>
      <div className="rd__nav">
        <button type="button" className="rd__btn" onClick={() => go(page - 1)} disabled={page <= 1} aria-label="Предыдущая страница">‹</button>
        <label className="rd__pg">
          <input type="number" min={1} max={total || 1} value={page} onChange={(e) => go(parseInt(e.target.value, 10) || 1)} aria-label="Номер страницы" />
          <span>из {total || "…"}</span>
        </label>
        <button type="button" className="rd__btn" onClick={() => go(page + 1)} disabled={!total || page >= total} aria-label="Следующая страница">›</button>
        <span className="rd__sp" />
        <button type="button" className="rd__btn" onClick={() => ts(-0.1)} disabled={tsize <= 0.8} aria-label="Мельче">A−</button>
        <button type="button" className="rd__btn" onClick={() => ts(0.1)} disabled={tsize >= 2} aria-label="Крупнее">A+</button>
      </div>
    </>
  )
}

/* ---------------- EPUB ---------------- */
type Ch = { href: string; title: string }
type Epub = { chapters: Ch[]; html: (i: number) => Promise<string>; revoke: () => void; resolve: (from: string, to: string) => number }

const dir = (p: string) => p.slice(0, p.lastIndexOf("/") + 1)
function join(base: string, rel: string) {
  const out: string[] = []
  for (const s of (base + rel).split("/")) { if (s === "..") out.pop(); else if (s && s !== ".") out.push(s) }
  return out.join("/")
}
const dec = (s: string) => { try { return decodeURIComponent(s) } catch { return s } }

async function openEpub(url: string): Promise<Epub> {
  const { default: JSZip } = await import("jszip")
  const res = await fetch(url)
  if (!res.ok) throw new Error("fetch")
  const zip = await JSZip.loadAsync(await res.arrayBuffer())
  const text = async (p: string) => (await zip.file(dec(p))?.async("string")) ?? ""
  const xml = (s: string) => new DOMParser().parseFromString(s, "application/xml")
  const container = xml(await text("META-INF/container.xml"))
  const opfPath = container.querySelector("rootfile")?.getAttribute("full-path")
  if (!opfPath) throw new Error("opf")
  const opf = xml(await text(opfPath))
  const root = dir(opfPath)
  const manifest = new Map<string, { href: string; type: string; props: string }>()
  opf.querySelectorAll("manifest > item").forEach((it) => manifest.set(it.getAttribute("id") ?? "", { href: join(root, it.getAttribute("href") ?? ""), type: it.getAttribute("media-type") ?? "", props: it.getAttribute("properties") ?? "" }))
  const spine = [...opf.querySelectorAll("spine > itemref")].map((r) => manifest.get(r.getAttribute("idref") ?? "")).filter((m): m is NonNullable<typeof m> => !!m && /html|xml/.test(m.type))
  if (!spine.length) throw new Error("spine")

  // оглавление: nav.xhtml (EPUB3) или toc.ncx (EPUB2)
  const titles = new Map<string, string>()
  const navItem = [...manifest.values()].find((m) => m.props.split(" ").includes("nav"))
  const ncxItem = [...manifest.values()].find((m) => m.type === "application/x-dtbncx+xml")
  try {
    if (navItem) {
      const d = new DOMParser().parseFromString(await text(navItem.href), "text/html")
      d.querySelectorAll("nav a[href]").forEach((a) => { const h = join(dir(navItem.href), (a.getAttribute("href") ?? "").split("#")[0]); if (!titles.has(h)) titles.set(h, (a.textContent ?? "").trim().replace(/\s+/g, " ")) })
    } else if (ncxItem) {
      const d = xml(await text(ncxItem.href))
      d.querySelectorAll("navPoint").forEach((n) => { const h = join(dir(ncxItem.href), (n.querySelector("content")?.getAttribute("src") ?? "").split("#")[0]); if (!titles.has(h)) titles.set(h, (n.querySelector("navLabel > text")?.textContent ?? "").trim()) })
    }
  } catch { /* без оглавления обойдёмся */ }
  const chapters = spine.map((m, i) => ({ href: m.href, title: titles.get(m.href) || `Часть ${i + 1}` }))

  const urls: string[] = []
  const blob = async (path: string) => {
    const f = zip.file(dec(path))
    if (!f) return null
    const mime = /\.png$/i.test(path) ? "image/png" : /\.gif$/i.test(path) ? "image/gif" : /\.webp$/i.test(path) ? "image/webp" : /\.svg$/i.test(path) ? "image/svg+xml" : "image/jpeg"
    const u = URL.createObjectURL(new Blob([await f.async("arraybuffer")], { type: mime }))
    urls.push(u)
    return u
  }
  const index = (href: string) => chapters.findIndex((c) => c.href === href)

  return {
    chapters,
    resolve: (from, to) => index(join(dir(from), to.split("#")[0])),
    revoke: () => urls.forEach((u) => URL.revokeObjectURL(u)),
    async html(i) {
      const ch = chapters[i]
      const d = new DOMParser().parseFromString(await text(ch.href), "text/html")
      // безопасность: книга приходит извне, убираем всё исполняемое и внешнее
      d.querySelectorAll("script,style,link,meta,base,iframe,object,embed,form,audio,video,noscript").forEach((n) => n.remove())
      d.querySelectorAll("*").forEach((n) => {
        for (const a of [...n.attributes]) {
          const k = a.name.toLowerCase()
          if (k.startsWith("on") || k === "style" || k === "srcset") n.removeAttribute(a.name)
          else if ((k === "href" || k === "src" || k === "xlink:href") && /^\s*(javascript|data):/i.test(a.value)) n.removeAttribute(a.name)
        }
      })
      for (const img of d.querySelectorAll("img,image")) {
        const attr = img.hasAttribute("src") ? "src" : img.hasAttribute("xlink:href") ? "xlink:href" : "href"
        const v = img.getAttribute(attr) ?? ""
        if (/^https?:/i.test(v) || !v) { img.remove(); continue }
        const u = await blob(join(dir(ch.href), v.split("#")[0]))
        if (!u) { img.remove(); continue }
        if (img.tagName.toLowerCase() === "image") {
          // обложки в SVG-обёртке превращаем в обычную картинку
          const el = d.createElement("img")
          el.src = u
          el.alt = ""
          img.closest("svg")?.replaceWith(el)
        } else img.setAttribute("src", u)
      }
      d.querySelectorAll("a[href]").forEach((a) => {
        const h = a.getAttribute("href") ?? ""
        if (/^https?:/i.test(h)) { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener noreferrer") }
        else if (h.startsWith("#")) a.removeAttribute("href")
        else { a.setAttribute("data-ch", String(index(join(dir(ch.href), h.split("#")[0])))); a.setAttribute("href", "#") }
      })
      return d.body?.innerHTML ?? ""
    },
  }
}

function EpubView({ id, url }: { id: string; url: string }) {
  const [ep, setEp] = useState<Epub | null>(null)
  const [ch, setCh] = useState(() => saved(id).p ?? 0)
  const [size, setSize] = useState(() => saved(id).z ?? 1)
  const [html, setHtml] = useState("")
  const [err, setErr] = useState("")
  const body = useRef<HTMLDivElement>(null)
  const touch = useRef(0)

  useEffect(() => {
    let dead = false
    let opened: Epub | null = null
    openEpub(url).then((e) => {
      if (dead) return e.revoke()
      opened = e
      setEp(e)
      setCh((c) => Math.min(Math.max(0, c), e.chapters.length - 1))
    }).catch(() => !dead && setErr("Не удалось открыть книгу. Попробуйте скачать файл."))
    return () => { dead = true; opened?.revoke() }
  }, [url])

  useEffect(() => {
    if (!ep) return
    let dead = false
    ep.html(ch).then((h) => { if (!dead) { setHtml(h); body.current?.scrollTo({ top: 0 }) } }).catch(() => !dead && setHtml("<p>Не удалось показать эту часть.</p>"))
    return () => { dead = true }
  }, [ep, ch])

  const total = ep?.chapters.length ?? 0
  const go = (n: number) => { if (!total) return; const c = Math.min(total - 1, Math.max(0, n)); setCh(c); keep(id, { p: c }) }
  const fs = (d: number) => { const z = Math.min(1.6, Math.max(0.8, Math.round((size + d) * 10) / 10)); setSize(z); keep(id, { z }) }

  return (
    <>
      <div
        className="rd__body rd__body--epub" ref={body} tabIndex={0}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(ch + 1); if (e.key === "ArrowLeft") go(ch - 1) }}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
        onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 90) go(ch + (dx < 0 ? 1 : -1)) }}
        onClick={(e) => {
          const a = (e.target as HTMLElement).closest("a[data-ch]")
          if (!a) return
          e.preventDefault()
          const n = Number(a.getAttribute("data-ch"))
          if (n >= 0) go(n)
        }}
      >
        {err ? <p className="rd__msg">{err}</p> : !ep ? <p className="rd__msg">Открываю книгу…</p> : (
          <article className="rd__text prose" style={{ fontSize: `${17 * size}px` }} dangerouslySetInnerHTML={{ __html: html }} />
        )}
      </div>
      <div className="rd__nav">
        <button type="button" className="rd__btn" onClick={() => go(ch - 1)} disabled={ch <= 0} aria-label="Предыдущая часть">‹</button>
        <Picker items={ep?.chapters.map((c) => c.title) ?? []} value={ch} onPick={go} />
        <button type="button" className="rd__btn" onClick={() => go(ch + 1)} disabled={!total || ch >= total - 1} aria-label="Следующая часть">›</button>
        <span className="rd__sp" />
        <button type="button" className="rd__btn" onClick={() => fs(-0.1)} disabled={size <= 0.8} aria-label="Мельче шрифт">A−</button>
        <button type="button" className="rd__btn" onClick={() => fs(0.1)} disabled={size >= 1.6} aria-label="Крупнее шрифт">A+</button>
      </div>
    </>
  )
}

/** Свой выпадающий список для оглавления: стандартный select выглядит чужеродно. */
function Picker({ items, value, onPick }: { items: string[]; value: number; onPick: (i: number) => void }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener("pointerdown", down)
    box.current?.querySelector<HTMLElement>("[aria-selected=true]")?.scrollIntoView({ block: "center" })
    return () => document.removeEventListener("pointerdown", down)
  }, [open])
  return (
    <div className="rd__pick" ref={box} onKeyDown={(e) => {
      if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); setOpen(false) }
    }}>
      <button type="button" className="rd__pick-btn" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} disabled={!items.length} onClick={() => setOpen((o) => !o)}>
        <span>{items[value] ?? "Оглавление"}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {open && (
        <ul className="rd__pick-list" id={id} role="listbox" aria-label="Оглавление">
          {items.map((t, i) => (
            <li key={i} role="option" aria-selected={i === value}>
              <button type="button" onClick={() => { onPick(i); setOpen(false) }}><span>{t}</span>{i === value && <i aria-hidden="true">✓</i>}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
