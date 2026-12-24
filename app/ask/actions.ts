"use server"

import { createHash } from "crypto"
import { headers } from "next/headers"
import { db } from "@/lib/supabase"
import { TESTIMONY_PREFIX } from "@/lib/questions"

export type AskState = { ok?: boolean; msg?: string } | null

const clean = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/\r\n/g, "\n").trim().slice(0, max)

export async function askQuestion(_: AskState, fd: FormData): Promise<AskState> {
  return submitMessage(fd, false)
}

export async function askTestimony(_: AskState, fd: FormData): Promise<AskState> {
  return submitMessage(fd, true)
}

async function submitMessage(fd: FormData, testimony: boolean): Promise<AskState> {
  if (clean(fd.get("website"), 100)) return { ok: true }
  if (testimony && fd.get("publish_consent") !== "on") return { msg: "Подтвердите согласие на публикацию после проверки." }
  const raw = clean(fd.get("question"), testimony ? 1000 - TESTIMONY_PREFIX.length : 1000)
  if (raw.length < 10) return { msg: "Напишите подробнее: хотя бы 10 символов." }
  if (!testimony && raw.startsWith(TESTIMONY_PREFIX)) return { msg: "Для свидетельства используйте специальную форму." }
  const question = testimony ? TESTIMONY_PREFIX + raw : raw
  const name = testimony && fd.get("show_name") !== "on" ? "" : clean(fd.get("name"), 60)
  const showName = fd.get("show_name") === "on" && !!name

  const h = await headers()
  const ip = (h.get("x-vercel-forwarded-for") || h.get("x-real-ip") || h.get("x-forwarded-for") || "local").split(",")[0].trim()
  const ipHash = createHash("sha256").update(`${ip}:${process.env.SESSION_SECRET ?? ""}`).digest("hex").slice(0, 16)

  const s = db()
  const since = new Date(Date.now() - 3600_000).toISOString()
  const mine = await s.from("questions").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since)
  if (mine.error) return { msg: "Сейчас отправить сообщение не получается. Попробуйте позже." }
  if ((mine.count ?? 0) >= 3) return { msg: "Вы уже отправили несколько сообщений. Попробуйте чуть позже." }
  const all = await s.from("questions").select("id", { count: "exact", head: true }).gte("created_at", since)
  if ((all.count ?? 0) >= 60) return { msg: "Сейчас слишком много сообщений. Попробуйте позже." }

  const { error } = await s.from("questions").insert({ name: name || null, show_name: showName, question, ip_hash: ipHash, is_published: false, ...(!testimony && fd.get("discussion_consent") === "on" ? { discussion_consent: true } : {}) })
  if (error) {
    console.error("askQuestion failed:", error.message)
    return { msg: "Не удалось отправить сообщение. Попробуйте позже." }
  }
  return { ok: true }
}
