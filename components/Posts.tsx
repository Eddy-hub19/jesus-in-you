import { loadPosts, fmt, type Post } from "@/lib/posts"

// Заглушки: показываются, только пока в базе нет ни одного реального поста.
const CHANNEL = `https://t.me/${process.env.TELEGRAM_CHANNEL_USERNAME ?? ""}`
const MOCK: Post[] = [
  { id: 0, ids: [], source: "telegram", title: null, blocks: null, hidden: false, at: "2026-10-31T09:00:00Z", url: CHANNEL, media: [{ type: "photo", url: "/img/post-colossians-3-23.jpg" }],
    html: "<b>Работай для Господа</b>\nГосподи, помоги мне сегодня трудиться от сердца и во всём быть верным Тебе. Колоссянам 3:23." },
  { id: 0, ids: [], source: "telegram", title: null, blocks: null, hidden: false, at: "2026-10-30T09:00:00Z", url: CHANNEL, media: [{ type: "photo", url: "/img/post-ephesians-2-10.jpg" }],
    html: "<b>Мы — Его творение</b>\nНебесный Отец, благодарю Тебя за новую жизнь во Христе. Помоги мне замечать, кому я могу послужить. Ефесянам 2:10." },
  { id: 0, ids: [], source: "telegram", title: null, blocks: null, hidden: false, at: "2026-10-29T09:00:00Z", url: CHANNEL, media: [{ type: "photo", url: "/img/post-proverbs-3-6.jpg" }],
    html: "<b>Доверь Богу свой путь</b>\nГосподи, помоги мне искать Твою волю в каждом решении. Научи доверять Тебе. Притчи 3:6." },
]


export function PostCard({ p }: { p: Post }) {
  const ready = p.media.filter((m) => m.url)
  const missing = p.media.length > ready.length
  const shown = ready.slice(0, 4)
  return (
    <article className="post reveal">
      {shown.length === 0 && (
        <div className="post__media post__media--1 post__media--ph">
          <img src="/img/post-placeholder.png" alt="" loading="lazy" width={512} height={512} />
        </div>
      )}
      {shown.length > 0 && (
        <div className={`post__media post__media--${shown.length > 1 ? 2 : 1}`}>
          {shown.map((m, i) =>
            m.type === "video" ? (
              <video key={i} src={m.url!} controls preload="metadata" playsInline />
            ) : (
              <img key={i} src={m.url!} alt="" loading="lazy" width={m.width} height={m.height} />
            ),
          )}
        </div>
      )}
      <div className="post__body">
        <time dateTime={p.at}>{fmt(p.at)}</time>
        {p.title && <h3>{p.title}</h3>}
        {p.html && <div className="post__text" dangerouslySetInnerHTML={{ __html: p.html }} />}
        {p.url && missing && (
          <a className="btn btn--outline" href={p.url} target="_blank" rel="noopener noreferrer">
            Смотреть в Telegram
          </a>
        )}
        <div className="post__links">
          {p.id > 0 && (
            <a className="textlink" href={`/blog/${p.id}`}>
              Читать полностью <span aria-hidden="true">→</span>
            </a>
          )}
          {p.url && (
            <a className="textlink textlink--sm" href={p.url} target="_blank" rel="noopener noreferrer">
              Читать в Telegram <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

export default async function Posts() {
  const real = (await loadPosts()).slice(0, 3)
  const posts = real.length ? real : MOCK
  return (
    <div className="posts" id="materials">
      {posts.map((p, i) => (
        <PostCard p={p} key={p.id || i} />
      ))}
    </div>
  )
}
