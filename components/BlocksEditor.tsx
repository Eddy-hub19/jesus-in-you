"use client"

import { signUploads } from "@/app/admin/actions"
import { RichEditor } from "@/components/RichEditor"

// Редактор блоков «текст / фото» (для страниц блоков). Состояние держит родитель.
export type EB = { k: number } & ({ t: "text"; v: string } | { t: "img"; path?: string; url?: string; file?: File; preview?: string })

const TYPES = ["image/jpeg", "image/png", "image/webp"]
let seq = 0
export const nk = () => ++seq

/** Загружает новые файлы в Storage по подписанным ссылкам. Возвращает текст ошибки или null. */
export async function uploadFresh(all: EB[]): Promise<string | null> {
  const fresh = all.filter((b): b is Extract<EB, { t: "img" }> => b.t === "img" && !!b.file)
  if (!fresh.length) return null
  const r = await signUploads(fresh.map((b) => ({ type: b.file!.type, size: b.file!.size })), "blocks")
  if (!r.items) return r.msg ?? "Ошибка загрузки."
  for (const [n, b] of fresh.entries()) {
    const body = new FormData()
    body.append("cacheControl", "3600")
    body.append("", b.file!)
    const res = await fetch(r.items[n].url, { method: "PUT", body })
    if (!res.ok) return "Не удалось загрузить фото. Попробуйте ещё раз."
    b.path = r.items[n].path
    b.file = undefined
  }
  return null
}

export function BlocksEditor({ blocks, onChange, onError }: { blocks: EB[]; onChange: (b: EB[]) => void; onError: (m: string) => void }) {
  const imgs = blocks.filter((b) => b.t === "img").length
  const move = (i: number, d: number) => {
    const n = [...blocks]
    const j = i + d
    if (j < 0 || j >= n.length) return
    ;[n[i], n[j]] = [n[j], n[i]]
    onChange(n)
  }
  function addFiles(list: FileList | null) {
    const files = [...(list ?? [])]
    if (!files.length) return
    if (imgs + files.length > 10) return onError("Не больше 10 фото на страницу.")
    for (const f of files) {
      if (!TYPES.includes(f.type)) return onError("Допустимы только jpeg, png и webp.")
      if (f.size > 5 * 1024 * 1024) return onError(`«${f.name}» больше 5 МБ.`)
    }
    onChange([...blocks, ...files.map((file) => ({ k: nk(), t: "img" as const, file, preview: URL.createObjectURL(file) }))])
  }
  return (
    <>
      <div className="adm-blocks">
        {blocks.map((b, i) => (
          <div className="adm-block" key={b.k}>
            <div className="adm-block__bar">
              <span>{b.t === "text" ? "Текст" : "Фото"} · блок {i + 1}</span>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Выше">↑</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === blocks.length - 1} aria-label="Ниже">↓</button>
              <button type="button" onClick={() => onChange(blocks.filter((_, x) => x !== i))} aria-label="Удалить">✕</button>
            </div>
            {b.t === "text" ? (
              <RichEditor value={b.v} rows={8} preview="toggle" onChange={(v) => onChange(blocks.map((x, y) => (y === i && x.t === "text" ? { ...x, v } : x)))} />
            ) : (
              <img src={b.preview ?? b.url} alt="" />
            )}
          </div>
        ))}
      </div>
      <div className="adm-add">
        <button type="button" className="btn btn--outline" onClick={() => onChange([...blocks, { k: nk(), t: "text", v: "" }])}>+ Текст</button>
        <label className="btn btn--outline" style={{ cursor: "pointer" }}>
          + Фото ({imgs}/10)
          <input type="file" accept={TYPES.join(",")} multiple hidden disabled={imgs >= 10} onChange={(e) => { addFiles(e.target.files); e.target.value = "" }} />
        </label>
      </div>
    </>
  )
}
