import { db } from "@/lib/supabase"
import { MEDIA_PREFIX } from "@/lib/media-item"
import { publicMedia } from "@/lib/mobile-content"
import { QCOLS, type Question, TESTIMONY_PREFIX, authorOf } from "@/lib/questions"

export const dynamic = "force-dynamic"
const headers = { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" }

export async function GET() {
  try {
    const { data, error } = await db().from("site_texts").select("key,value")
      .like("key", MEDIA_PREFIX + "%").order("updated_at", { ascending: false }).limit(500)
    if (error) throw error
    const { data: questions, error: questionError } = await db().from("questions").select(QCOLS)
      .eq("is_published", true).like("question", TESTIMONY_PREFIX + "%").order("answered_at", { ascending: false }).limit(30)
    if (questionError) throw questionError
    const testimonies = ((questions ?? []) as Question[]).map(q => ({
      id: q.id, name: authorOf(q), text: q.question.slice(TESTIMONY_PREFIX.length), note: q.answer,
    }))
    return Response.json({ version: 1, media: publicMedia(data ?? []), testimonies }, { headers })
  } catch {
    return Response.json({ error: "Content unavailable" }, { status: 503, headers })
  }
}
