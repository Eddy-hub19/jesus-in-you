// Сжатие книги прямо в браузере перед загрузкой. Работает только если файл тяжёлый, чтобы не портить лёгкие книги.
// EPUB: пережимаются картинки внутри, текст не трогаем.
// PDF: сначала без потерь (перепаковка), и только если файл всё равно не влезает в лимит, страницы пережимаются в картинки.
export const SOFT_BYTES = 10 * 1024 * 1024

type Progress = (text: string) => void
const bmpSide = (w: number, h: number, max: number) => Math.min(1, max / Math.max(w, h))
const toBlob = (c: HTMLCanvasElement, type: string, q?: number) => new Promise<Blob | null>((ok) => c.toBlob(ok, type, q))

export async function compressBook(file: File, limit: number, progress: Progress): Promise<File> {
  if (file.size <= SOFT_BYTES) return file
  const isEpub = /\.epub$/i.test(file.name)
  const out = isEpub ? await compressEpub(file, progress) : await compressPdf(file, limit, progress)
  return out.size < file.size ? out : file
}

async function compressEpub(file: File, progress: Progress): Promise<File> {
  const { default: JSZip } = await import("jszip")
  const zip = await JSZip.loadAsync(file)
  const imgs = Object.values(zip.files).filter((f) => !f.dir && /\.(jpe?g|png)$/i.test(f.name))
  let n = 0
  for (const f of imgs) {
    progress(`Оптимизирую картинки: ${++n} из ${imgs.length}`)
    try {
      const src = await f.async("blob")
      if (src.size < 150 * 1024) continue
      const bmp = await createImageBitmap(src)
      const k = bmpSide(bmp.width, bmp.height, 1600)
      const c = document.createElement("canvas")
      c.width = Math.round(bmp.width * k)
      c.height = Math.round(bmp.height * k)
      c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height)
      const png = /\.png$/i.test(f.name)
      const b = await toBlob(c, png ? "image/png" : "image/jpeg", 0.82)
      // имя и тип остаются прежними, чтобы не ломать ссылки внутри книги
      if (b && b.size < src.size) zip.file(f.name, b, { compression: "STORE" })
    } catch { /* оставляем картинку как есть */ }
  }
  progress("Упаковываю книгу…")
  const mt = zip.file("mimetype")
  if (mt) zip.file("mimetype", await mt.async("string"), { compression: "STORE" }) // по стандарту EPUB без сжатия
  const blob = await zip.generateAsync({ type: "blob", mimeType: "application/epub+zip", compression: "DEFLATE", compressionOptions: { level: 9 } })
  return new File([blob], file.name, { type: "application/epub+zip" })
}

async function compressPdf(file: File, limit: number, progress: Progress): Promise<File> {
  const { PDFDocument } = await import("pdf-lib")
  const bytes = new Uint8Array(await file.arrayBuffer())
  let best: File = file
  // 1) без потерь
  try {
    progress("Оптимизирую PDF…")
    const doc = await PDFDocument.load(bytes, { updateMetadata: false })
    const saved = await doc.save({ useObjectStreams: true })
    if (saved.byteLength < file.size) best = new File([saved as BlobPart], file.name, { type: "application/pdf" })
  } catch { /* зашифрованный или нестандартный PDF: идём дальше */ }
  if (best.size <= limit) return best

  // 2) файл всё ещё не влезает: пережимаем страницы в картинки, от мягкого качества к сильному
  const pdf = await import("pdfjs-dist")
  pdf.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs"
  const task = pdf.getDocument({ data: bytes.slice() })
  const src = await task.promise
  try {
    for (const [width, q] of [[1400, 0.8], [1200, 0.7], [1000, 0.6], [800, 0.5]] as const) {
      const out = await PDFDocument.create()
      for (let i = 1; i <= src.numPages; i++) {
        progress(`Сжимаю страницы (${width}px): ${i} из ${src.numPages}`)
        const pg = await src.getPage(i)
        const base = pg.getViewport({ scale: 1 })
        const vp = pg.getViewport({ scale: width / base.width })
        const c = document.createElement("canvas")
        c.width = Math.round(vp.width)
        c.height = Math.round(vp.height)
        await pg.render({ canvas: c, viewport: vp }).promise
        const jpg = await toBlob(c, "image/jpeg", q)
        if (!jpg) throw new Error("jpeg")
        const img = await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()))
        out.addPage([base.width, base.height]).drawImage(img, { x: 0, y: 0, width: base.width, height: base.height })
        c.width = c.height = 0
        pg.cleanup()
      }
      const saved = await out.save({ useObjectStreams: true })
      if (saved.byteLength < best.size) best = new File([saved as BlobPart], file.name, { type: "application/pdf" })
      if (best.size <= limit) break
    }
  } finally { task.destroy() }
  return best
}
