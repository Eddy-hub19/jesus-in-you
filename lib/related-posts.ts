import { plain, type Post } from "./posts"

const common = new Set(["этот","этого","этой","этим","этой","этой","когда","который","которая","которые","которого","почему","можно","нужно","чтобы","своей","своего","свою","своих","себя","себе","будет","есть","только","также","божий","божье","божьего","христос","христа","иисус","иисуса","богом","бога","божия"])
function words(text: string) {
  return new Set(text.toLocaleLowerCase("ru").replace(/ё/g, "е").match(/[а-яa-z]{4,}/g)?.filter(w => !common.has(w)).map(w => w.slice(0, 5)) ?? [])
}
export function relatedPosts(current: Post, posts: Post[], limit = 3): { posts: Post[]; matched: boolean } {
  const title = words(current.title || plain(current.html).slice(0, 100))
  const body = words(plain(current.html).slice(0, 1200))
  const ranked = posts.filter(p => p.id !== current.id && !p.ids.some(id => current.ids.includes(id))).map(p => {
    const otherTitle = words(p.title || plain(p.html).slice(0, 100))
    const otherBody = words(plain(p.html).slice(0, 1200))
    let score = 0
    for (const w of title) if (otherTitle.has(w)) score += 4
    for (const w of title) if (otherBody.has(w)) score += 1
    for (const w of body) if (otherTitle.has(w)) score += 1
    return { post: p, score }
  }).sort((a, b) => b.score - a.score)
  return { posts: ranked.slice(0, limit).map(r => r.post), matched: ranked.length > 0 && ranked[0].score >= 4 }
}
