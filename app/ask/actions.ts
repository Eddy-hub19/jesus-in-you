"use server"

import { createHash } from "crypto"
import { headers } from "next/headers"
import { db } from "@/lib/supabase"

export type AskState = { ok?: boolean; msg?: string } | null

const clean = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/\r\n/g, "\n").trim().slice(0, max)

/** Публичная форма «Задать вопрос». Без входа, поэтому: проверка длины, «приманка» для ботов и лимит отправок. */
export async function askQuestion(_: AskState, fd: FormData): Promise<AskState> {
  if (clean(fd.get("website"), 100)) return { ok: true } // поле-приманка заполнено: это бот, молча «принимаем»
  const question = clean(fd.get("question"), 1000)
  const name = clean(fd.get("name"), 60)
  if (question.length < 10) return { msg: "Напишите вопрос подробнее: хотя бы 10 символов." }
  const showName = fd.get("show_name") === "on" && !!name

  const h = await headers()
  const ip = (h.get("x-vercel-forwarded-for") || h.get("x-real-ip") || h.get("x-forwarded-for") || "local").split(",")[0].trim()
  const ipHash = createHash("sha256").update(`${ip}:${process.env.SESSION_SECRET ?? ""}`).digest("hex").slice(0, 16)

  const s = db()
  const since = new Date(Date.now() - 3600_000).toISOString()
  const mine = await s.from("questions").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since)
  if (mine.error) return { msg: "Сейчас отправить вопрос не получается. Попробуйте позже." }
  if ((mine.count ?? 0) >= 3) return { msg: "Вы уже отправили несколько вопросов. Попробуйте чуть позже." }
  const all = await s.from("questions").select("id", { count: "exact", head: true }).gte("created_at", since)
  if ((all.count ?? 0) >= 60) return { msg: "Сейчас слишком много вопросов. Попробуйте позже." }

  const { error } = await s.from("questions").insert({ name: name || null, show_name: showName, question, ip_hash: ipHash })
  if (error) {
    console.error("askQuestion failed:", error.message)
    return { msg: "Не удалось отправить вопрос. Попробуйте позже." }
  }
  return { ok: true }
}
