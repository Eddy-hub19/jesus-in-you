import { deletePost, setHidden } from "@/app/admin/actions"
import { ConfirmForm } from "@/components/AdminPostForm"
import { fmt, plain, type Post } from "@/lib/posts"
import { BlogTheme } from "@/components/AdminBlogTheme"
import type { PostTheme } from "@/lib/story-types"

function Row({ p }: { p: Post }) {
  const manual = p.source === "manual"
  const text = p.title || plain(p.html) || (p.media.length ? "(только медиа)" : "(пусто)")
  return (
    <li className="adm-row">
      <div className="adm-row__main">
        <b>{text.length > 90 ? text.slice(0, 90) + "…" : text}</b>
        <small>{fmt(p.at)} · {manual ? "Вручную" : "Telegram"} · {p.hidden ? "Скрыт" : "На сайте"}</small>
      </div>
      <div className="adm-row__act">
        {manual && <a href={`/admin?s=edit&id=${p.id}`}>Редактировать</a>}
        {!p.hidden && !manual && (
          <ConfirmForm action={setHidden} ids={p.ids} extra={{ hide: "1" }} className="danger" msg="Пост исчезнет с сайта. Сначала удалите его в Telegram, иначе он останется в канале">Удалить с сайта</ConfirmForm>
        )}
        {manual && <ConfirmForm action={deletePost} ids={[p.id]} className="danger" msg="Удалить пост навсегда вместе с фото? Это нельзя отменить.">Удалить навсегда</ConfirmForm>}
      </div>
    </li>
  )
}

const plural = (n: number, a: string, b: string, c: string) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? a : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? b : c}`
const dayKey = (iso: string) => new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" })

export default function AdminPosts({ posts, theme = "plain" }: { posts: Post[]; theme?: PostTheme }) {
  const shown = posts.filter((p) => !p.hidden)
  // группы по дням (посты уже идут от новых к старым); самый свежий день раскрыт
  const days: { key: string; at: string; list: Post[] }[] = []
  for (const p of shown) {
    const k = dayKey(p.at)
    const d = days[days.length - 1]
    if (d && d.key === k) d.list.push(p)
    else days.push({ key: k, at: p.at, list: [p] })
  }
  return (
    <>
      <BlogTheme initial={theme} />
      <p className="adm-hint">Telegram не сообщает сайту об удалениях. Если удалили пост в канале, нажмите «Удалить с сайта» здесь.</p>
      <p><a className="btn btn--accent" href="/admin?s=new">+ Новый пост</a></p>
      <h2>Посты</h2>
      {days.length ? (
        days.map((d, i) => (
          <details className="adm-day" key={d.key} open={i === 0}>
            <summary>
              <span className="adm-day__d">{fmt(d.at)}</span>
              <span className="adm-day__n">{plural(d.list.length, "пост", "поста", "постов")}</span>
            </summary>
            <ul className="adm-list">{d.list.map((p) => <Row p={p} key={p.id} />)}</ul>
          </details>
        ))
      ) : (
        <p className="adm-hint">Пока нет постов.</p>
      )}
    </>
  )
}
