import type { Metadata } from "next"
import { isAdmin } from "@/lib/auth"
import { FIELDS, getTexts } from "@/lib/texts"
import { db } from "@/lib/supabase"
import { loadPosts, type Block } from "@/lib/posts"
import { LoginForm, TextsForm } from "@/components/AdminForms"
import { PostEditor } from "@/components/AdminPostForm"
import { CardsEditor } from "@/components/AdminCards"
import { getCards, getMinistryPhotos } from "@/lib/cards"
import { MinistryPhotos } from "@/components/AdminMinistry"
import { AdminTabs } from "@/components/AdminTabs"
import { logout } from "@/app/admin/actions"
import AdminPosts from "@/components/AdminPosts"

export const metadata: Metadata = { title: "Админка", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function Admin({ searchParams }: { searchParams: Promise<{ s?: string; id?: string }> }) {
  if (!(await isAdmin())) {
    return <main className="container adm-wrap"><LoginForm /></main>
  }
  const { s = "texts", id } = await searchParams
  let body
  if (s === "posts") body = <AdminPosts posts={await loadPosts(true)} />
  else if (s === "cards") body = <CardsEditor initial={await getCards()} />
  else if (s === "ministry") body = <MinistryPhotos initial={await getMinistryPhotos()} />
  else if (s === "new") body = <PostEditor />
  else if (s === "edit") {
    const { data } = /^\d{1,15}$/.test(id ?? "") ? await db().from("posts").select("id,title,posted_at,blocks").eq("id", Number(id)).eq("source", "manual").maybeSingle() : { data: null }
    body = data ? <PostEditor initial={{ id: data.id, title: data.title ?? "", at: data.posted_at, blocks: (data.blocks ?? []) as Block[] }} /> : <p>Пост не найден.</p>
  } else body = <TextsForm fields={FIELDS} values={await getTexts()} />
  const tab = s === "cards" || s === "ministry" ? s : ["posts", "new", "edit"].includes(s) ? "posts" : "texts"
  return (
    <main className="container adm-wrap">
      <header className="adm-bar">
        <div className="adm-bar__top">
          <b>Админка</b>
          <div className="adm-top__r">
            <a className="textlink" href="/" target="_blank" rel="noopener noreferrer">Открыть сайт <span aria-hidden="true">↗</span></a>
            <form action={logout}><button className="textlink">Выйти</button></form>
          </div>
        </div>
        <AdminTabs tab={tab} />
      </header>
      {body}
    </main>
  )
}
