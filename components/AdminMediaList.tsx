import type { MediaInput } from "./MediaForm"
import type { SermonDetails } from "@/lib/media-metadata"

type Item = MediaInput & { id: string; url: string; hidden: boolean; created: string; sermon?: SermonDetails }
const labels = { photo: "Фотография", video: "Видео", audio: "Аудио" }
const field = { display: "block", width: "100%", padding: 10, border: "1px solid #d9cdbd", borderRadius: 10, background: "#fffdf9", color: "#2e2925" }

export default function AdminMediaList({ items, edit, status, query }: {
  items: Item[]; edit: (form: FormData) => Promise<void>; status: string; query: string
}) {
  const drafts = items.filter(i => i.hidden).length
  const filtered = items.filter(i => (status === "draft" ? i.hidden : status === "published" ? !i.hidden : status === "sermon" ? !!i.sermon || i.category === "Проповеди" : true) &&
    (!query || [i.title, i.category, i.description, i.sermon?.scripture, i.sermon?.speaker].join(" ").toLocaleLowerCase("ru").includes(query.toLocaleLowerCase("ru"))))
  return <section id="materials-admin" style={{ marginTop: 32 }}>
    <h2>Материалы ({items.length})</h2>
    <p>Опубликовано: {items.length - drafts} · Черновики: {drafts}</p>
    <form method="get" style={{ display: "grid", gap: 10, padding: 16, background: "#fffaf2", borderRadius: 16 }}>
      <input type="hidden" name="manage" value="1" />
      <label>Статус <select style={field} name="status" defaultValue={status}>
        <option value="">Все материалы</option><option value="published">Опубликованные</option>
        <option value="draft">Черновики</option><option value="sermon">Проповеди</option>
      </select></label>
      <label>Поиск <input style={field} name="q" defaultValue={query} placeholder="Название, тема или место Писания" /></label>
      <button className="chip chip--sky">Показать</button>
    </form>
    {!filtered.length && <p>Материалов по этому запросу нет.</p>}
    {filtered.map(i => <details key={i.id} style={{ background: "#fffaf2", border: "1px solid #e8dccb", borderRadius: 18, padding: 18, margin: "12px 0" }}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>{i.title} · {labels[i.kind]} · {i.hidden ? "Черновик" : "Опубликовано"}</summary>
      <form action={edit} style={{ display: "grid", gap: 10, marginTop: 12 }}>
        <input type="hidden" name="id" value={i.id} />
        <label>Название<input style={field} name="title" defaultValue={i.title} required maxLength={120} /></label>
        <label>Категория<input style={field} name="category" defaultValue={i.category} maxLength={60} /></label>
        <label>Описание<textarea style={field} name="description" defaultValue={i.description} maxLength={1000} rows={3} /></label>
        {i.kind !== "photo" && <fieldset style={{ border: "1px solid #d9cdbd", borderRadius: 12 }}>
          <legend>Данные проповеди</legend>
          <label><input type="checkbox" name="sermon" defaultChecked={!!i.sermon || i.category === "Проповеди"} /> Это проповедь</label>
          <label>Место Писания<input style={field} name="scripture" defaultValue={i.sermon?.scripture} maxLength={120} /></label>
          <label>Проповедник<input style={field} name="speaker" defaultValue={i.sermon?.speaker} maxLength={100} /></label>
          <label>Серия<input style={field} name="series" defaultValue={i.sermon?.series} maxLength={120} /></label>
          <label>Номер в серии<input style={field} name="part" type="number" min={1} max={999} defaultValue={i.sermon?.part ?? ""} /></label>
          <label>Дата служения<input style={field} name="eventDate" type="date" defaultValue={i.sermon?.eventDate ?? ""} /></label>
          <label>Место служения<input style={field} name="eventPlace" maxLength={120} defaultValue={i.sermon?.eventPlace ?? ""} /></label>
          <label>Событие<select style={field} name="eventType" defaultValue={i.sermon?.eventType ?? ""}><option value="">Не указано</option>{["Богослужение","Встреча","Конференция","Другое"].map(t=><option key={t}>{t}</option>)}</select></label>
          <label>Конспект проповеди<textarea style={field} name="notes" defaultValue={i.notes ?? ""} maxLength={20000} rows={8} /></label>
          <label>Минуты<input style={field} name="minutes" type="number" min={1} max={600} step={1} defaultValue={i.sermon?.minutes ?? ""} /></label>
        </fieldset>}
        {i.kind === "audio" && <label><input type="checkbox" name="featured" defaultChecked={i.featured} /> Показывать на главной</label>}
        <label><input type="checkbox" name="hidden" defaultChecked={i.hidden} /> Черновик (скрыть из каталога)</label>
        <a href={`/media/item/${i.id}?preview=1`} target="_blank" rel="noreferrer">Предпросмотр материала ↗</a>
        <a href={i.url} target="_blank" rel="noreferrer">Открыть файл или видео ↗</a>
        {!i.hidden && <a href={"/media/item/" + i.id}>Открыть страницу материала →</a>}
        <button type="submit" className="chip chip--sky">Сохранить изменения</button>
      </form>
    </details>)}
  </section>
}
