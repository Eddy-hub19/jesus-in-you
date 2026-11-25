import { after, NextResponse } from "next/server"
import { timingSafeEqual } from "crypto"
import { db } from "@/lib/supabase"
import { revalidateBlog } from "@/lib/posts"
import { download, scrub, toHtml, type Entity } from "@/lib/telegram"

const BUCKET = "telegram-media"
const LIMIT = 20 * 1024 * 1024 // лимит скачивания ботом
const MIME: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm" }

type Media = { type: "photo" | "video"; url: string | null; width?: number; height?: number }
type PendingFile = { fileId: string; size?: number }

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

export async function POST(req: Request) {
  const secret = req.headers.get("x-telegram-bot-api-secret-token") ?? ""
  if (!process.env.TELEGRAM_WEBHOOK_SECRET || !same(secret, process.env.TELEGRAM_WEBHOOK_SECRET)) {
    return new NextResponse(null, { status: 401 })
  }

  let update: any
  try {
    update = await req.json()
  } catch {
    return NextResponse.json({ ok: true })
  }

  const edited = !!update.edited_channel_post
  const msg = update.channel_post ?? update.edited_channel_post
  if (!msg) return NextResponse.json({ ok: true }) // всё остальное игнорируем
  if (String(msg.chat?.id) !== process.env.TELEGRAM_CHANNEL_ID) return new NextResponse(null, { status: 403 })

  try {
    const text: string = msg.text ?? msg.caption ?? ""
    const entities: Entity[] = msg.entities ?? msg.caption_entities ?? []
    let media: Media | null = null
    let file: PendingFile | null = null
    if (msg.photo?.length) {
      const p = msg.photo[msg.photo.length - 1] // наибольший размер
      media = { type: "photo", url: null, width: p.width, height: p.height }
      file = { fileId: p.file_id, size: p.file_size }
    } else if (msg.video) {
      media = { type: "video", url: null, width: msg.video.width, height: msg.video.height }
      file = { fileId: msg.video.file_id, size: msg.video.file_size }
    }
    if (!text && !media) return NextResponse.json({ ok: true }) // служебные сообщения

    const chatId = msg.chat.id as number
    const messageId = msg.message_id as number
    const supabase = db()
    const textHtml = toHtml(text, entities)
    const key = { chat_id: chatId, message_id: messageId }

    // Правка: обновляем только текст, уже загруженное медиа не трогаем.
    let isNew = true
    if (edited) {
      const { data } = await supabase.from("posts").select("id").match(key).maybeSingle()
      if (data) {
        const { error } = await supabase
          .from("posts")
          .update({ text_html: textHtml, edited_at: new Date((msg.edit_date ?? msg.date) * 1000).toISOString() })
          .match(key)
        if (error) throw error
        isNew = false
      }
    }
    if (isNew) {
      const { error } = await supabase.from("posts").upsert(
        {
          ...key,
          media_group_id: msg.media_group_id ?? null,
          text_html: textHtml,
          media: media ? [media] : [],
          telegram_url: `https://t.me/${process.env.TELEGRAM_CHANNEL_USERNAME}/${messageId}`,
          posted_at: new Date(msg.date * 1000).toISOString(),
          edited_at: edited ? new Date((msg.edit_date ?? msg.date) * 1000).toISOString() : null,
        },
        { onConflict: "chat_id,message_id" },
      )
      if (error) throw error
    }
    revalidateBlog()

    // Медиа догружаем уже после ответа 200.
    if (isNew && media && file) {
      const m = media
      const f = file
      after(async () => {
        try {
          if (f.size && f.size > LIMIT) return // слишком большое: пост остаётся, на сайте кнопка «Смотреть в Telegram»
          const d = await download(f.fileId)
          if (!d) return
          const path = `${chatId}/${messageId}.${d.ext}`
          const up = await supabase.storage.from(BUCKET).upload(path, d.buf, { contentType: MIME[d.ext] ?? "application/octet-stream", upsert: true })
          if (up.error) throw up.error
          const url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
          const { error } = await supabase.from("posts").update({ media: [{ ...m, url }] }).match(key)
          if (error) throw error
          revalidateBlog()
        } catch (e) {
          console.error("telegram media failed:", scrub(e))
        }
      })
    }
  } catch (e) {
    console.error("telegram webhook failed:", scrub(e))
  }
  return NextResponse.json({ ok: true })
}
