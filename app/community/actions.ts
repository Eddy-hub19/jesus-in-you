"use server"
import { createHmac } from "crypto"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/supabase"
import { isAdmin } from "@/lib/auth"
import { COMMENT_COLS, commentBelongs, isId, topicColumn, visibleTopic, type Topic, type Comment, type ModerationStatus } from "@/lib/community"

export type CommunityState = { ok?: boolean; msg: string } | null
const unavailable = { msg: "Сейчас отправить сообщение не получается. Попробуйте позже." }
const clean = (v: FormDataEntryValue | null, max: number) => typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/\r\n/g,"\n").trim().slice(0,max+1) : ""
async function rate(table: "community_comments" | "community_prayers", limit: number) {
  const secret = process.env.SESSION_SECRET
  if (!secret) return null
  const h = await headers()
  const ip = (h.get("x-vercel-forwarded-for") || h.get("x-real-ip") || h.get("x-forwarded-for") || "local").split(",")[0].trim()
  const ipHash = createHmac("sha256",secret).update("community:"+ip).digest("hex")
  const s = db(), since = new Date(Date.now()-3600000).toISOString()
  const [mine,all] = await Promise.all([
    s.from(table).select("id",{count:"exact",head:true}).eq("ip_hash",ipHash).gte("created_at",since),
    s.from(table).select("id",{count:"exact",head:true}).gte("created_at",since),
  ])
  if (mine.error || all.error) return null
  return { ipHash, allowed: (mine.count ?? 0)<limit && (all.count ?? 0)<120 }
}
function parse(fd: FormData, min: number, max: number) {
  const body = clean(fd.get("body"),max), name = clean(fd.get("display_name"),60)
  if (body.length<min || body.length>max || name.length>60) return { error: "Проверьте длину текста и имени." }
  if (fd.get("consent") !== "on") return { error: "Подтвердите согласие на публичную публикацию после проверки." }
  return { body, display_name: name || null }
}
export async function submitPrayer(_: CommunityState, fd: FormData): Promise<CommunityState> {
  if (clean(fd.get("website"),100)) return {ok:true,msg:"Просьба отправлена на проверку."}
  const parsed = parse(fd,10,1500)
  if ("error" in parsed) return {msg:parsed.error!}
  try {
    const r = await rate("community_prayers",3)
    if (!r) return unavailable
    if (!r.allowed) return {msg:"Слишком много сообщений. Попробуйте позже."}
    const {error} = await db().from("community_prayers").insert({...parsed,ip_hash:r.ipHash,status:"pending"})
    return error ? unavailable : {ok:true,msg:"Молитвенная просьба отправлена на проверку."}
  } catch { return unavailable }
}
export async function submitComment(topic: Topic, parent: number | null, _: CommunityState, fd: FormData): Promise<CommunityState> {
  if (clean(fd.get("website"),100)) return {ok:true,msg:"Комментарий отправлен на проверку."}
  if (!topic || !["question","prayer"].includes(topic.kind) || !isId(topic.id) || (parent !== null && !isId(parent))) return {msg:"Некорректная тема."}
  const parsed = parse(fd,2,1000)
  if ("error" in parsed) return {msg:parsed.error!}
  try {
    if (!(await visibleTopic(topic))) return {msg:"Это обсуждение сейчас недоступно."}
    const s = db()
    if (parent !== null) {
      const {data,error} = await s.from("community_comments").select(COMMENT_COLS).eq("id",parent).eq("status","published").maybeSingle()
      if (error || !data || data.parent_id !== null || !commentBelongs(data as Comment,topic)) return {msg:"Этот комментарий сейчас недоступен."}
    }
    const r = await rate("community_comments",8)
    if (!r) return unavailable
    if (!r.allowed) return {msg:"Слишком много сообщений. Попробуйте позже."}
    const {error} = await s.from("community_comments").insert({...parsed,[topicColumn(topic.kind)]:topic.id,parent_id:parent,ip_hash:r.ipHash,status:"pending"})
    return error ? unavailable : {ok:true,msg:"Комментарий отправлен на проверку. После одобрения его увидят все."}
  } catch { return unavailable }
}
export async function moderateCommunity(kind: "prayer" | "comment", id: number, status: ModerationStatus): Promise<CommunityState> {
  if (!(await isAdmin())) return {msg:"Требуется вход администратора."}
  if (!["prayer","comment"].includes(kind) || !isId(id) || !["published","hidden","pending"].includes(status)) return {msg:"Некорректное действие."}
  try {
    const s = db()
    if (kind === "comment" && status === "published") {
      const {data,error} = await s.from("community_comments").select(COMMENT_COLS).eq("id",id).maybeSingle()
      if (error || !data) return {msg:"Комментарий не найден."}
      const topic: Topic = data.question_id !== null ? {kind:"question",id:data.question_id} : {kind:"prayer",id:data.prayer_id!}
      if (!(await visibleTopic(topic))) return {msg:"Сначала опубликуйте тему обсуждения."}
      if (data.parent_id !== null) {
        const {data:p,error:pe} = await s.from("community_comments").select(COMMENT_COLS).eq("id",data.parent_id).eq("status","published").maybeSingle()
        if (pe || !p || p.parent_id !== null || !commentBelongs(p as Comment,topic)) return {msg:"Сначала опубликуйте исходный комментарий."}
      }
    }
    const {data,error} = await s.from(kind==="prayer"?"community_prayers":"community_comments").update({status}).eq("id",id).select("id").maybeSingle()
    if (error || !data) return {msg:"Не удалось сохранить."}
    revalidatePath("/questions")
    return {ok:true,msg:status==="published"?"Опубликовано.":status==="hidden"?"Скрыто.":"Возвращено на проверку."}
  } catch { return {msg:"Не удалось сохранить."} }
}
