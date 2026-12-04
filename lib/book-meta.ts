// Достаёт из файла книги название, автора, описание и обложку (всё делается в браузере, файл никуда не отправляется).
export type BookMeta = { title?: string; author?: string; description?: string; cover?: File }

const clean = (s?: string | null) => (s ?? "").replace(/\s+/g, " ").trim()
const plain = (html: string) => {
  const d = new DOMParser().parseFromString(html, "text/html")
  d.querySelectorAll("br,p,div,li").forEach((n) => n.append("\n"))
  return (d.body.textContent ?? "").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n\n").trim()
}
const MIME: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" }

export async function readBookMeta(file: File): Promise<BookMeta> {
  try {
    return /\.epub$/i.test(file.name) ? await epubMeta(file) : await pdfMeta(file)
  } catch {
    return {}
  }
}

const dir = (p: string) => p.slice(0, p.lastIndexOf("/") + 1)
function join(base: string, rel: string) {
  const out: string[] = []
  for (const s of (base + rel).split("/")) { if (s === "..") out.pop(); else if (s && s !== ".") out.push(s) }
  return out.join("/")
}

async function epubMeta(file: File): Promise<BookMeta> {
  const { default: JSZip } = await import("jszip")
  const zip = await JSZip.loadAsync(file)
  const xml = (s: string) => new DOMParser().parseFromString(s, "application/xml")
  const opfPath = xml((await zip.file("META-INF/container.xml")?.async("string")) ?? "").querySelector("rootfile")?.getAttribute("full-path")
  if (!opfPath) return {}
  const opf = xml((await zip.file(opfPath)?.async("string")) ?? "")
  const first = (name: string) => clean(opf.getElementsByTagNameNS("*", name)[0]?.textContent)
  const meta: BookMeta = { title: first("title"), author: first("creator"), description: plain(opf.getElementsByTagNameNS("*", "description")[0]?.textContent ?? "") }

  // обложка: item со свойством cover-image (EPUB3) или <meta name="cover"> (EPUB2), иначе картинка с «cover» в имени
  const items = [...opf.querySelectorAll("manifest > item")].map((i) => ({ id: i.getAttribute("id") ?? "", href: i.getAttribute("href") ?? "", type: i.getAttribute("media-type") ?? "", props: i.getAttribute("properties") ?? "" }))
  const coverId = [...opf.querySelectorAll("metadata > meta")].find((m) => m.getAttribute("name") === "cover")?.getAttribute("content")
  const img = items.find((i) => i.props.split(" ").includes("cover-image"))
    ?? items.find((i) => i.id === coverId && /^image\//.test(i.type))
    ?? items.find((i) => /^image\//.test(i.type) && /cover/i.test(i.id + i.href))
  if (img) {
    const data = await zip.file(decodeURIComponent(join(dir(opfPath), img.href)))?.async("blob")
    const ext = img.href.split(".").pop()?.toLowerCase() ?? ""
    if (data && MIME[ext]) meta.cover = new File([data], `cover.${ext}`, { type: MIME[ext] })
  }
  return meta
}

async function pdfMeta(file: File): Promise<BookMeta> {
  const pdf = await import("pdfjs-dist")
  pdf.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs"
  const task = pdf.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  try {
    const doc = await task.promise
    const info = ((await doc.getMetadata()).info ?? {}) as Record<string, unknown>
    const title = clean(String(info.Title ?? ""))
    const meta: BookMeta = {
      // служебные названия вроде «Microsoft Word - Документ1.docx» пропускаем
      title: title && !/\.(docx?|pdf|indd|tex)$|^(microsoft word|untitled|безымянный)/i.test(title) ? title : undefined,
      author: clean(String(info.Author ?? "")) || undefined,
      description: clean(String(info.Subject ?? "")) || undefined,
    }
    // обложка: первая страница
    const pg = await doc.getPage(1)
    const base = pg.getViewport({ scale: 1 })
    const vp = pg.getViewport({ scale: 900 / base.width })
    const c = document.createElement("canvas")
    c.width = Math.round(vp.width)
    c.height = Math.round(vp.height)
    await pg.render({ canvas: c, viewport: vp }).promise
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/webp", 0.86))
    if (blob) meta.cover = new File([blob], "cover.webp", { type: "image/webp" })
    return meta
  } finally { task.destroy() }
}
