import type { Metadata } from "next"
import { isAdmin } from "@/lib/auth"
import { FIELDS, getTexts } from "@/lib/texts"
import { db } from "@/lib/supabase"
import { loadPosts, type Block } from "@/lib/posts"
import { LoginForm, TextsForm } from "@/components/AdminForms"
import { PostEditor } from "@/components/AdminPostForm"
import { QuizzesEditor } from "@/components/AdminQuizzes"
import { StoriesEditor } from "@/components/AdminStories"
import { getQuizzes } from "@/lib/quizzes"
import { getStories } from "@/lib/stories"
import { SectionsEditor } from "@/components/AdminSections"
import { getBlogTheme, getSections } from "@/lib/sections"
import { CardsEditor } from "@/components/AdminCards"
import { getCards, getMinistryPhotos } from "@/lib/cards"
import { AdminTabs } from "@/components/AdminTabs"
import { logout } from "@/app/admin/actions"
import { QuestionsAdmin } from "@/components/AdminQuestions"
import { getAllQuestions, QUESTIONS_SQL } from "@/lib/questions"
import { BooksEditor } from "@/components/AdminBooks"
import { getBooks } from "@/lib/books"
import { GreetingEditor } from "@/components/AdminGreeting"
import { getGreeting } from "@/lib/greeting"
import AdminPosts from "@/components/AdminPosts"
import AdminCommunity from "@/components/AdminCommunity"

export const metadata: Metadata = { title: "Админка", robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function Admin({ searchParams }: { searchParams: Promise<{ s?: string; id?: string }> }) {
  if (!(await isAdmin())) {
    return <main className="container adm-wrap"><LoginForm /></main>
  }
  const { s = "texts", id } = await searchParams
  const waiting = (await getAllQuestions()).items.filter((q) => !q.answer).length
  let body
  if (s === "posts") body = <AdminPosts posts={await loadPosts(true)} theme={await getBlogTheme()} />
  else if (s === "cards") body = <CardsEditor initial={await getCards()} />
  else if (s === "questions") { const qs = await getAllQuestions(); body = <QuestionsAdmin initial={qs.items} available={qs.available} sql={QUESTIONS_SQL} /> }
  else if (s === "academy-review") { const [{default: Review},{default:catalog}] = await Promise.all([import("@/components/AdminAcademyReview"),import("@/data/academy-catalog.json")]); body = <Review catalog={catalog} course={id}/> }
  else if (s === "community") body = <AdminCommunity/>
  else if (s === "quizzes") body = <QuizzesEditor initial={await getQuizzes()} />
  else if (s === "stories") body = <StoriesEditor initial={await getStories()} />
  else if (s === "books") body = <BooksEditor initial={await getBooks()} />
  else if (s === "greeting") body = <GreetingEditor initial={await getGreeting()} />
  else if (s === "sections") body = <SectionsEditor initial={await getSections()} />
  else if (s === "new") body = <PostEditor />
  else if (s === "edit") {
    const { data } = /^\d{1,15}$/.test(id ?? "") ? await db().from("posts").select("id,title,posted_at,blocks").eq("id", Number(id)).eq("source", "manual").maybeSingle() : { data: null }
    body = data ? <PostEditor initial={{ id: data.id, title: data.title ?? "", at: data.posted_at, blocks: (data.blocks ?? []) as Block[] }} /> : <p>Пост не найден.</p>
  } else body = <TextsForm fields={FIELDS} values={await getTexts()} photos={(await getMinistryPhotos()) ?? []} />
  const tab = ["academy-review", "cards", "quizzes", "stories", "sections", "questions", "community", "books", "greeting"].includes(s) ? s : ["posts", "new", "edit"].includes(s) ? "posts" : "texts"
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
        <AdminTabs tab={tab} badges={{ questions: waiting }} />
      </header>
      {body}
    </main>
  )
}
