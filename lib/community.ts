import { db } from "./supabase"
import { getPublishedQA, QCOLS, TESTIMONY_PREFIX, type Question } from "./questions"

export type Topic = { kind: "question" | "prayer"; id: number }
export type Comment = { id: number; question_id: number | null; prayer_id: number | null; parent_id: number | null; display_name: string | null; body: string; created_at: string }
export type Prayer = { id: number; display_name: string | null; body: string; created_at: string }
export type ModerationStatus = "pending" | "published" | "hidden"
export type AdminComment = Comment & { status: ModerationStatus }
export type AdminPrayer = Prayer & { status: ModerationStatus }
export const COMMENT_COLS = "id,question_id,prayer_id,parent_id,display_name,body,created_at"
export const PRAYER_COLS = "id,display_name,body,created_at"
export const isId = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v > 0
export const topicColumn = (kind: Topic["kind"]) => kind === "question" ? "question_id" : "prayer_id"
export const commentBelongs = (c: Comment, t: Topic) => c[topicColumn(t.kind)] === t.id
export const displayName = (name: string | null) => name || "Аноним"

export async function visibleTopic(topic: Topic): Promise<boolean> {
  const s = db()
  if (topic.kind === "question") {
    const { data, error } = await s.from("questions").select("id,question,answer,discussion_consent").eq("id", topic.id).eq("is_published", true).maybeSingle()
    return !error && !!data && !data.question.startsWith(TESTIMONY_PREFIX) && (!!data.answer || data.discussion_consent === true)
  }
  const { data, error } = await s.from("community_prayers").select("id").eq("id", topic.id).eq("status", "published").maybeSingle()
  return !error && !!data
}

export async function getCommunity() {
  const fallback = async () => ({ available: false, questions: (await getPublishedQA()).items, prayers: [] as Prayer[], comments: [] as Comment[] })
  try {
    const s = db()
    const [qa, pr] = await Promise.all([
      s.from("questions").select(`${QCOLS},discussion_consent` as const).eq("is_published", true).not("question", "like", TESTIMONY_PREFIX + "%").order("created_at", { ascending: false }).limit(50),
      s.from("community_prayers").select(PRAYER_COLS).eq("status", "published").order("created_at", { ascending: false }).limit(50),
    ])
    if (qa.error || pr.error) return fallback()
    const questions = (qa.data ?? []).filter(q => !!q.answer || q.discussion_consent === true) as Question[]
    const prayers = (pr.data ?? []) as Prayer[]
    const [qc, pc] = await Promise.all([
      questions.length ? s.from("community_comments").select(COMMENT_COLS).eq("status", "published").in("question_id", questions.map(q => q.id)).order("created_at").limit(1000) : s.from("community_comments").select(COMMENT_COLS).limit(0),
      prayers.length ? s.from("community_comments").select(COMMENT_COLS).eq("status", "published").in("prayer_id", prayers.map(p => p.id)).order("created_at").limit(1000) : s.from("community_comments").select(COMMENT_COLS).limit(0),
    ])
    if (qc.error || pc.error) return fallback()
    // Never return replies to a hidden/missing parent.
    const all = [...(qc.data ?? []), ...(pc.data ?? [])] as Comment[]
    const roots = new Map(all.filter(c => c.parent_id === null).map(c => [c.id, c]))
    const comments = all.filter(c => { if (c.parent_id === null) return true; const p = roots.get(c.parent_id); return p && p.question_id === c.question_id && p.prayer_id === c.prayer_id })
    return { available: true, questions, prayers, comments }
  } catch { return fallback() }
}
export async function getCommunityAdmin() {
  try {
    const s = db()
    const [p, c] = await Promise.all([
      s.from("community_prayers").select(`${PRAYER_COLS},status` as const).order("status").order("created_at", { ascending: false }).limit(200),
      s.from("community_comments").select(`${COMMENT_COLS},status` as const).order("status").order("created_at", { ascending: false }).limit(300),
    ])
    if (p.error || c.error) throw Error("unavailable")
    const prayers = (p.data ?? []) as AdminPrayer[], comments = (c.data ?? []) as AdminComment[]
    const qids = [...new Set(comments.flatMap(c => c.question_id === null ? [] : [c.question_id]))]
    const q = qids.length ? await s.from("questions").select("id,question,is_published").in("id", qids) : {data:[],error:null}
    if (q.error) throw Error("unavailable")
    return { available: true, prayers, comments, questions: (q.data ?? []) as { id: number; question: string; is_published: boolean }[] }
  } catch { return { available: false, prayers: [] as AdminPrayer[], comments: [] as AdminComment[], questions: [] as { id: number; question: string; is_published: boolean }[] } }
}
