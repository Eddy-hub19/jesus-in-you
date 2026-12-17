"use client"

import { useMemo, useState } from "react"
import { saveGreeting, signGreetingUpload } from "@/app/admin/actions"
import { MAX_AUDIO_BYTES, MAX_AUDIO_MB, type Greeting } from "@/lib/greeting"

const mb = (n: number) => (n / 1024 / 1024).toFixed(1).replace(".", ",") + " МБ"

/** Волна из файла: берём ~56 столбиков громкости. Если браузер не умеет декодировать формат, вернём пусто (на сайте будет узор). */
async function peaksOf(f: File, n = 56): Promise<number[]> {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AC()
    const buf = await ctx.decodeAudioData(await f.arrayBuffer())
    void ctx.close()
    const ch = buf.getChannelData(0)
    const step = Math.floor(ch.length / n) || 1
    const out: number[] = []
    for (let i = 0; i < n; i++) {
      let s = 0
      const from = i * step
      const to = Math.min(ch.length, from + step)
      for (let j = from; j < to; j += 8) s += ch[j] * ch[j]
      out.push(Math.sqrt(s / Math.max(1, (to - from) / 8)))
    }
    const mx = Math.max(...out) || 1
    return out.map((v) => Math.pow(v / mx, 0.7))
  } catch { return [] }
}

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

export function GreetingEditor({ initial }: { initial: Greeting | null }) {
  const [g, setG] = useState<Greeting | null>(initial)
  const [file, setFile] = useState<File | null>(null)
  const [peaks, setPeaks] = useState<number[]>(initial?.peaks ?? [])
  const [title, setTitle] = useState(initial?.title ?? "Приветствие с канала")
  const [caption, setCaption] = useState(initial?.caption ?? "Послушай, с чего всё начинается")
  const [busy, setBusy] = useState(false)
  const [prog, setProg] = useState("")
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : g?.url ?? ""), [file, g])
  const err = (t: string) => setMsg({ ok: false, t })

  async function pick(f: File | undefined) {
    if (!f) return
    if (!/\.(mp3|ogg|oga|m4a|aac|wav|webm|opus)$/i.test(f.name)) return err("Нужен аудиофайл: mp3, ogg, m4a или wav.")
    if (f.size > MAX_AUDIO_BYTES) return err(`Файл ${mb(f.size)}, максимум ${MAX_AUDIO_MB} МБ.`)
    setMsg(null)
    setProg("Строю волну…")
    setFile(f)
    setPeaks(await peaksOf(f))
    setProg("")
  }

  async function save() {
    setBusy(true)
    setMsg(null)
    try {
      let path = g?.path
      let size = g?.size
      if (file) {
        const r = await signGreetingUpload(file.name, file.size)
        if (!r.url || !r.path) return err(r.msg ?? "Ошибка загрузки.")
        const ok = await put(r.url, file, (p) => setProg(`Загружаю: ${Math.round(p * 100)}%`))
        if (!ok) return err("Не удалось загрузить файл. Попробуйте ещё раз.")
        path = r.path
        size = file.size
      }
      if (!path) return err("Выберите аудиофайл.")
      setProg("")
      const r = await saveGreeting({ path, size, title, caption, peaks })
      if (r.ok) { setG(r.greeting ?? null); setFile(null) }
      setMsg({ ok: !!r.ok, t: r.msg ?? "" })
    } catch {
      err("Ошибка сети. Попробуйте ещё раз.")
    } finally {
      setBusy(false)
      setProg("")
    }
  }

  async function remove() {
    if (!confirm("Убрать приветствие с сайта?")) return
    setBusy(true)
    const r = await saveGreeting(null)
    if (r.ok) { setG(null); setFile(null); setPeaks([]) }
    setMsg({ ok: !!r.ok, t: r.msg ?? "" })
    setBusy(false)
  }

  return (
    <form className="adm-form" onSubmit={(e) => { e.preventDefault(); save() }}>
      <section className="adm-sec">
        <h2>Голосовое приветствие</h2>
        <p className="adm-hint">Плеер-«голосовое» на главной, над голубым блоком. Загрузи mp3, ogg, m4a или wav (до {MAX_AUDIO_MB} МБ): волна построится сама. Пока файла нет, блок на сайте скрыт.</p>
        <div className="adm-file">
          <span className="adm-file__fmt">AUDIO</span>
          <span className="adm-file__name">{file ? <><b>{file.name}</b> · {mb(file.size)}</> : g ? <>загружено · {mb(g.size)}</> : "не загружен"}</span>
          <label className="btn btn--outline" style={{ cursor: "pointer" }}>
            {g || file ? "Заменить" : "Выбрать файл"}
            <input type="file" hidden disabled={busy} accept=".mp3,.ogg,.oga,.m4a,.aac,.wav,.webm,.opus,audio/*" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; pick(f) }} />
          </label>
        </div>
        {(file || g) && (
          <audio controls preload="metadata" style={{ width: "100%" }} src={preview} />
        )}
        <label>Заголовок
          <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label>Подпись <small>необязательно</small>
          <input value={caption} maxLength={200} onChange={(e) => setCaption(e.target.value)} />
        </label>
        {g && <button type="button" className="btn btn--outline adm-btn-danger" style={{ alignSelf: "flex-start" }} disabled={busy} onClick={remove}>Убрать приветствие с сайта</button>}
      </section>
      <div className="adm__bar">
        <button className="btn btn--accent" disabled={busy}>{busy ? "Сохраняю…" : "Сохранить"}</button>
        {(prog || msg) && <span className={!prog && msg && !msg.ok ? "adm__msg adm__msg--err" : "adm__msg"} role="status">{prog || msg?.t}</span>}
      </div>
    </form>
  )
}
