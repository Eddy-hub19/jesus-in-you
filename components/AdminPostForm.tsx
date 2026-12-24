"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { savePost, signUploads } from "@/app/admin/actions"
import { hasRevelationTag, revelationTag, topicHashtag, topics } from "@/lib/topics"

export function ConfirmForm({ action, ids, extra, msg, className, children }: { action: (fd: FormData) => void | Promise<void>; ids: number[]; extra?: Record<string, string>; msg?: string; className?: string; children: ReactNode }) {
  return (
    <form action={action} onSubmit={(e) => { if (msg && !confirm(msg)) e.preventDefault() }}>
      <input type="hidden" name="ids" value={ids.join(",")} />
      {Object.entries(extra ?? {}).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <button className={className}>{children}</button>
    </form>
  )
}

type B = { k: number } & ({ t: "text"; v: string } | { t: "img"; path?: string; url?: string; file?: File; preview?: string })
export type Initial = { id: number; title: string; at: string; blocks: ({ t: "text"; v: string } | { t: "img"; url: string; path: string })[] }

const TYPES = ["image/jpeg", "image/png", "image/webp"]
const pad = (n: number) => String(n).padStart(2, "0")
const local = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
let seq = 0
const DRAFT_KEY="christinyou-admin-text-draft-v1"
type TextDraft={title:string;date:string;texts:string[]}

export function PostEditor({ initial }: { initial?: Initial }) {
  const router = useRouter()
  const [title, setTitle] = useState(initial?.title ?? "")
  const [date, setDate] = useState(initial ? local(new Date(initial.at)) : "")
  const [blocks, setBlocks] = useState<B[]>(() => (initial?.blocks.length ? initial.blocks : [{ t: "text", v: "" }]).map((b) => ({ ...b, k: ++seq }) as B))
  const [err, setErr] = useState("")
  const [busy, setBusy] = useState(false)
  const [preview,setPreview]=useState(false)
  const [draft,setDraft]=useState<TextDraft|null>(null)
  const [draftStatus,setDraftStatus]=useState("")
  const [ownsDraft,setOwnsDraft]=useState(false)
  useEffect(() => { if (!initial) {
    setDate(local(new Date()))
    try{const d=JSON.parse(localStorage.getItem(DRAFT_KEY)||"null");if(d&&typeof d.title==="string"&&typeof d.date==="string"&&Array.isArray(d.texts)&&d.texts.every((t:unknown)=>typeof t==="string"))setDraft(d)}catch{}
  } }, [initial])
  function saveDraft(){
    if(initial)return
    const texts=blocks.flatMap(b=>b.t==="text"?[b.v]:[])
    if(!title.trim()&&!texts.some(t=>t.trim())){setDraftStatus("Добавьте заголовок или текст.");return}
    if(draft&&!ownsDraft&&!confirm("Заменить ранее сохранённый текстовый черновик?"))return
    const next={title,date,texts}
    try{localStorage.setItem(DRAFT_KEY,JSON.stringify(next));setDraft(next);setOwnsDraft(true);setDraftStatus("Текстовый черновик сохранён в этом браузере. Фото нужно будет добавить снова.")}catch{setDraftStatus("Не удалось сохранить черновик.")}
  }
  function restoreDraft(){if(!draft||initial)return;if((title.trim()||blocks.some(b=>b.t==="img"||(b.t==="text"&&b.v.trim())))&&!confirm("Заменить содержимое текущей формы сохранённым черновиком?"))return
    setTitle(draft.title);setDate(draft.date||local(new Date()));setBlocks((draft.texts.length?draft.texts:[""]).map(v=>({k:++seq,t:"text",v})));setOwnsDraft(true);setDraftStatus("Черновик восстановлен. Проверьте дату и добавьте нужные фото.")
  }
  function discardDraft(){if(!draft||!confirm("Удалить сохранённый текстовый черновик?"))return;try{localStorage.removeItem(DRAFT_KEY);setDraft(null);setOwnsDraft(false);setDraftStatus("Черновик удалён.")}catch{setDraftStatus("Не удалось удалить черновик.")}}


  const imgCount = blocks.filter((b) => b.t === "img").length
  const move = (i: number, d: number) => setBlocks((a) => { const n = [...a]; const j = i + d; if (j < 0 || j >= n.length) return a; [n[i], n[j]] = [n[j], n[i]]; return n })
  const drop = (i: number) => setBlocks((a) => a.filter((_, x) => x !== i))
  const setText = (i: number, v: string) => setBlocks((a) => a.map((b, x) => (x === i && b.t === "text" ? { ...b, v } : b)))

  const allText=blocks.flatMap(b=>b.t==="text"?[b.v]:[]).join("\n")
  const inRevelations=hasRevelationTag(allText)
  const containsTag=(tag:string)=>allText.split(/\s+/).includes(tag)
  function toggleTag(tag:string,already:boolean){
    setBlocks(items=>{
      if(already)return items.map(b=>b.t==="text"?{...b,v:b.v.split(/(\s+)/).map(part=>part.toLocaleLowerCase("ru")===tag.toLocaleLowerCase("ru")?"":part).join("").trim()}:b)
      const idx=items.findLastIndex(b=>b.t==="text")
      if(idx<0)return [...items,{k:++seq,t:"text",v:tag}]
      return items.map((b,i)=>i===idx&&b.t==="text"?{...b,v:b.v.trimEnd()+"\n\n"+tag}:b)
    })
  }

  function addFiles(list: FileList | null) {
    const files = [...(list ?? [])]
    if (!files.length) return
    if (imgCount + files.length > 10) return setErr("Не больше 10 изображений.")
    for (const f of files) {
      if (!TYPES.includes(f.type)) return setErr("Допустимы только jpeg, png и webp.")
      if (f.size > 5 * 1024 * 1024) return setErr(`«${f.name}» больше 5 МБ.`)
    }
    setErr("")
    setBlocks((a) => [...a, ...files.map((file) => ({ k: ++seq, t: "img" as const, file, preview: URL.createObjectURL(file) }))])
  }

  async function submit() {
    setErr("")
    if (!blocks.some((b) => (b.t === "text" ? b.v.trim() : true))) return setErr("Добавьте текст или фото.")
    setBusy(true)
    try {
      const next = [...blocks]
      const fresh = next.filter((b): b is Extract<B, { t: "img" }> => b.t === "img" && !!b.file)
      if (fresh.length) {
        const r = await signUploads(fresh.map((b) => ({ type: b.file!.type, size: b.file!.size })))
        if (!r.items) return setErr(r.msg ?? "Ошибка загрузки.")
        for (const [n, b] of fresh.entries()) {
          const body = new FormData()
          body.append("cacheControl", "3600")
          body.append("", b.file!)
          const res = await fetch(r.items[n].url, { method: "PUT", body })
          if (!res.ok) return setErr("Не удалось загрузить изображение. Попробуйте ещё раз.")
          b.path = r.items[n].path
          b.file = undefined
        }
        setBlocks(next)
      }
      const res = await savePost({
        id: initial?.id,
        title,
        date: new Date(date).toISOString(),
        blocks: next.map((b) => (b.t === "text" ? { t: "text", v: b.v } : { t: "img", path: b.path! })),
      })
      if (!res.ok) return setErr(res.msg ?? "Не удалось сохранить.")
      if(!initial&&ownsDraft){try{localStorage.removeItem(DRAFT_KEY)}catch{}}
      router.push("/admin?s=posts")
      router.refresh()
    } catch {
      setErr("Ошибка сети. Попробуйте ещё раз.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="adm-form" onSubmit={(e) => { e.preventDefault(); submit() }}>
      <section className="adm-sec">
        <h2>{initial ? "Редактирование поста" : "Новый пост"}</h2>
        {!initial&&<div className="adm-hint"><p>Можно сохранить текстовый черновик в этом браузере, не публикуя его. Фотографии и черновик не синхронизируются между устройствами.</p><div style={{display:"flex",flexWrap:"wrap",gap:8}}><button type="button" className="chip" onClick={saveDraft} disabled={busy}>Сохранить текстовый черновик</button>{draft&&<><button type="button" className="chip" onClick={restoreDraft} disabled={busy}>Восстановить черновик</button><button type="button" className="chip" onClick={discardDraft} disabled={busy}>Удалить черновик</button></>}</div><p role="status">{draftStatus}</p></div>}
        <label>
          Заголовок <small>необязательно</small>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
        </label>
        <label>
          Дата публикации
          <input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} required /><small>Дата используется для сортировки; сохранение публикует материал по обычным правилам. Это не отложенная публикация.</small>
        </label>
        <fieldset style={{border:"1px solid var(--line)",borderRadius:14,padding:12}}>
          <legend>Размещение и темы</legend>
          <label style={{display:"flex",alignItems:"center",gap:8}}><input type="checkbox" checked={inRevelations} onChange={()=>toggleTag(revelationTag,inRevelations)}/> Показать также в «Откровения от Духа»</label>
          <p className="adm-hint">Пост публикуется один раз. Выбранные темы станут хештегами и помогут найти его в коллекциях и RSS.</p>
          <div className="chips" style={{display:"flex",flexWrap:"wrap",gap:6}}>
            {topics.map(t=>{const tag=topicHashtag(t),selected=containsTag(tag);return <button key={t.slug} type="button" className={selected?"chip chip--sage":"chip"} aria-pressed={selected} onClick={()=>toggleTag(tag,selected)}>{t.title}</button>})}
          </div>
        </fieldset>
      </section>
      <section className="adm-sec">
        <h2>Содержимое</h2>
        <p className="adm-hint">Добавляй, брат, текстовые и фото-блоки в любом порядке: на странице поста они пойдут сверху вниз так же. Пустая строка в тексте — новый абзац, а ссылки http/https станут кликабельными. Стих из Библии, например «Я есмь путь…» (Ин. 14:6), оформится как цитата сам.</p>
        <p className="adm-hint">Чтобы вставить запись из медиатеки в текст, добавьте отдельной строкой [[media:ID]] с идентификатором из адреса страницы материала. <a href="/media" target="_blank" rel="noreferrer">Открыть медиатеку ↗</a></p>
        <div className="adm-blocks">
          {blocks.map((b, i) => (
            <div className="adm-block" key={b.k}>
              <div className="adm-block__bar">
                <span>{b.t === "text" ? "Текст" : "Фото"}</span>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Выше">↑</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === blocks.length - 1} aria-label="Ниже">↓</button>
                <button type="button" onClick={() => drop(i)} aria-label="Удалить блок">✕</button>
              </div>
              {b.t === "text" ? (
                <textarea value={b.v} onChange={(e) => setText(i, e.target.value)} rows={6} aria-label="Текст" />
              ) : (
                <img src={b.preview ?? b.url} alt="" />
              )}
            </div>
          ))}
        </div>
        <div className="adm-add">
          <button type="button" className="btn btn--outline" onClick={() => setBlocks((a) => [...a, { k: ++seq, t: "text", v: "" }])}>+ Текст</button>
          <label className="btn btn--outline" style={{ cursor: "pointer", flexDirection: "row" }}>
            + Фото ({imgCount}/10)
            <input type="file" accept={TYPES.join(",")} multiple hidden disabled={imgCount >= 10} onChange={(e) => { addFiles(e.target.files); e.target.value = "" }} />
          </label>
        </div>
      </section>
      <section className="adm-sec"><button className="btn btn--outline" type="button" aria-expanded={preview} onClick={()=>setPreview(!preview)}>{preview?"Скрыть предпросмотр":"Предварительный просмотр"}</button>{preview&&<article style={{padding:18,marginTop:12,border:"1px solid var(--line)",borderRadius:18,background:"var(--card)",color:"var(--ink)"}}><small>Предпросмотр текста и фото · итоговое оформление цитат создаётся при публикации.</small><h2>{title||"Без заголовка"}</h2>{blocks.map(b=>b.t==="text"?<p key={b.k} style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{b.v}</p>:<img key={b.k} src={b.preview??b.url} alt="Фото публикации" style={{maxWidth:"100%",maxHeight:420,objectFit:"contain",borderRadius:12}}/>)}</article>}</section>
      <div className="adm__bar">
        <button className="btn btn--accent" disabled={busy}>{busy ? "Сохраняю…" : "Сохранить"}</button>
        <a className="textlink" href="/admin?s=posts">Отмена</a>
        {err && <span className="adm__msg adm__msg--err" role="alert">{err}</span>}
      </div>
    </form>
  )
}
