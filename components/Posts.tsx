import { loadPosts, fmt, type Post } from "@/lib/posts"
import { getBlogTheme } from "@/lib/sections"
import type { PostTheme } from "@/lib/story-types"
import Slider from "@/components/Slider"
import PostCardView from "@/components/PostCardView"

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


export function PostCard({ p, theme = "plain" }: { p: Post; theme?: PostTheme }) {
  return <PostCardView p={p} date={fmt(p.at)} theme={theme} />
}

export default async function Posts() {
  const theme = await getBlogTheme()
  const real = (await loadPosts()).slice(0, 9)
  const posts = real.length ? real : MOCK
  return (
    <div id="materials">
      <Slider label="Блог" trackClass="posts__track">
        {posts.map((p, i) => (
          <PostCard p={p} theme={theme} key={p.id || i} />
        ))}
      </Slider>
    </div>
  )
}
