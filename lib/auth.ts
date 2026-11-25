import { createHmac, timingSafeEqual, createHash } from "crypto"
import { cookies, headers } from "next/headers"
import { db } from "./supabase"

// В продакшене префикс __Host-: кука только по https, без Domain, на весь сайт
const COOKIE = process.env.NODE_ENV === "production" ? "__Host-admin_session" : "admin_session"
const TTL = 60 * 60 * 24 * 7 // 7 дней

const sha = (v: string) => createHash("sha256").update(v).digest()
// Ключ подписи зависит и от пароля: смена ADMIN_USERNAME, ADMIN_PASSWORD или SESSION_SECRET мгновенно разлогинивает все сессии.
const sign = (v: string) =>
  createHmac("sha256", `${process.env.SESSION_SECRET}:${sha(`${process.env.ADMIN_USERNAME ?? ""}\n${process.env.ADMIN_PASSWORD ?? ""}`).toString("hex")}`).update(v).digest("hex")

// Значения из окружения часто содержат лишнее при вставке в панель хостинга: пробелы, перенос строки, кавычки.
const clean = (v?: string) => (v ?? "").trim().replace(/^(["'])(.*)\1$/s, "$2").trim()

// Логин + пароль. Оба сравниваются за постоянное время и оба проверяются всегда (нельзя понять, что именно неверно).
// Если ADMIN_USERNAME не задан, вход остаётся только по паролю (обратная совместимость), задай его в окружении.
export function checkCredentials(user: string, pw: string) {
  const passOk = timingSafeEqual(sha(pw.trim()), sha(clean(process.env.ADMIN_PASSWORD)))
  const expected = clean(process.env.ADMIN_USERNAME).toLowerCase()
  const userOk = expected ? timingSafeEqual(sha(user.trim().toLowerCase()), sha(expected)) : true
  return { ok: passOk && userOk, passOk, userOk, userConfigured: !!expected }
}
export const credentialsOk = (user: string, pw: string) => checkCredentials(user, pw).ok

export async function createSession() {
  const exp = String(Math.floor(Date.now() / 1000) + TTL)
  const jar = await cookies()
  jar.set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: TTL,
  })
}

export async function destroySession() {
  ;(await cookies()).delete(COOKIE)
}

export async function isAdmin() {
  if (!process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) return false
  const v = (await cookies()).get(COOKIE)?.value
  if (!v) return false
  const [exp, sig] = v.split(".")
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false
  const a = Buffer.from(sig)
  const b = Buffer.from(sign(exp))
  return a.length === b.length && timingSafeEqual(a, b)
}

// Защита от перебора: 5 неудач за 15 минут с одного IP и 30 по всему сайту (против распределённого перебора).
// Счётчики в таблице admin_throttle (общие для всех серверных инстансов). Если таблицы нет, работаем в памяти процесса.
const WINDOW = 15 * 60_000
const LIMITS = { ip: 5, global: 30 }
type Rec = { n: number; t: number }
const mem = new Map<string, Rec>()

async function read(keys: string[]): Promise<Map<string, Rec>> {
  const out = new Map<string, Rec>()
  try {
    const { data, error } = await db().from("admin_throttle").select("k,n,t").in("k", keys)
    if (error) throw error
    for (const r of data ?? []) out.set(r.k, { n: r.n, t: Date.parse(r.t) })
  } catch {
    for (const k of keys) { const r = mem.get(k); if (r) out.set(k, r) }
  }
  return out
}
async function write(k: string, rec: Rec) {
  mem.set(k, rec)
  try { await db().from("admin_throttle").upsert({ k, n: rec.n, t: new Date(rec.t).toISOString() }, { onConflict: "k" }) } catch {}
}
async function clear(k: string) {
  mem.delete(k)
  try { await db().from("admin_throttle").delete().eq("k", k) } catch {}
}

export async function throttle(): Promise<{ blocked: boolean; fail: () => Promise<void>; reset: () => Promise<void> }> {
  const h = await headers()
  // Платформа подставляет настоящий IP клиента; доверяем ей, а не произвольному заголовку.
  const ip = (h.get("x-vercel-forwarded-for") || h.get("x-real-ip") || h.get("x-forwarded-for") || "local").split(",")[0].trim()
  const keys = { ip: `ip:${ip}`, global: "global" }
  const now = Date.now()
  const recs = await read([keys.ip, keys.global])
  const live = (k: string) => { const r = recs.get(k); return r && now - r.t <= WINDOW ? r : null }
  return {
    blocked: (live(keys.ip)?.n ?? 0) >= LIMITS.ip || (live(keys.global)?.n ?? 0) >= LIMITS.global,
    fail: async () => {
      for (const k of [keys.ip, keys.global]) {
        const r = live(k)
        await write(k, { n: (r?.n ?? 0) + 1, t: r?.t ?? now })
      }
      await new Promise((r) => setTimeout(r, 1000))
    },
    reset: () => clear(keys.ip),
  }
}
