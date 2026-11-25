import { deletePost, setHidden } from "@/app/admin/actions"
import { ConfirmForm } from "@/components/AdminPostForm"
import { fmt, plain, type Post } from "@/lib/posts"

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
        {p.hidden && <ConfirmForm action={setHidden} ids={p.ids} extra={{ hide: "0" }}>Вернуть на сайт</ConfirmForm>}
        {manual && <ConfirmForm action={deletePost} ids={[p.id]} className="danger" msg="Удалить пост навсегда вместе с фото? Это нельзя отменить.">Удалить навсегда</ConfirmForm>}
      </div>
    </li>
  )
}

export default function AdminPosts({ posts }: { posts: Post[] }) {
  const shown = posts.filter((p) => !p.hidden)
  const hidden = posts.filter((p) => p.hidden)
  return (
    <>
      <p className="adm-hint">Telegram не сообщает сайту об удалениях. Если удалили пост в канале, нажмите «Удалить с сайта» здесь.</p>
      <p><a className="btn btn--accent" href="/admin?s=new">+ Новый пост</a></p>
      <h2>Посты</h2>
      {shown.length ? <ul className="adm-list">{shown.map((p) => <Row p={p} key={p.id} />)}</ul> : <p className="adm-hint">Пока нет постов.</p>}
      {hidden.length > 0 && (
        <>
          <h2>Удалённые с сайта</h2>
          <ul className="adm-list">{hidden.map((p) => <Row p={p} key={p.id} />)}</ul>
        </>
      )}
    </>
  )
}
