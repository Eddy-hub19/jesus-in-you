import { db } from "./supabase"

export type Question = {
  id: number
  created_at: string
  name: string | null
  show_name: boolean
  question: string
  answer: string | null
  answered_at: string | null
  is_published: boolean
  discussion_consent?: boolean
}
export const QCOLS = "id,created_at,name,show_name,question,answer,answered_at,is_published"

export const TESTIMONY_PREFIX = "[СВИДЕТЕЛЬСТВО] "

export async function getPublishedQA(): Promise<{ available: boolean; items: Question[] }> {
  try {
    const { data, error } = await db().from("questions").select(QCOLS).eq("is_published", true).not("question", "like", TESTIMONY_PREFIX + "%").not("answer", "is", null).order("answered_at", { ascending: false }).limit(30)
    if (error) throw error
    return { available: true, items: (data ?? []) as Question[] }
  } catch {
    return { available: false, items: [] }
  }
}

export async function getPublishedTestimonies(): Promise<Question[]> {
  try {
    const { data, error } = await db().from("questions").select(QCOLS).eq("is_published", true).like("question", TESTIMONY_PREFIX + "%").order("answered_at", { ascending: false }).limit(30)
    if (error) return []
    return (data ?? []) as Question[]
  } catch { return [] }
}

export async function getAllQuestions(): Promise<{ available: boolean; items: Question[] }> {
  try {
    const s=db()
    const enhanced=await s.from("questions").select(QCOLS + ",discussion_consent").order("created_at", { ascending: false }).limit(300)
    const {data,error}=enhanced.error ? await s.from("questions").select(QCOLS).order("created_at", { ascending: false }).limit(300) : enhanced
    if (error) throw error
    return { available: true, items: (data ?? []) as Question[] }
  } catch {
    return { available: false, items: [] }
  }
}

export const authorOf = (q: Pick<Question, "name" | "show_name">) => (q.show_name && q.name ? q.name : "Аноним")

export const QUESTIONS_SQL = `-- Выполнить в Supabase: SQL Editor -> New query -> Run. Можно запускать повторно.
-- Вопросы посетителей. Публично читать и писать в таблицу нельзя: доступ только у сервера (service_role).
create table if not exists public.questions (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  name         text,                              -- имя, если посетитель его указал
  show_name    boolean not null default false,    -- показывать имя на сайте (false = «Аноним»)
  question     text not null,
  answer       text,
  answered_at  timestamptz,
  is_published boolean not null default false,    -- виден ли ответ на сайте
  ip_hash      text                               -- хэш адреса, только для защиты от спама
);
create index if not exists questions_created_idx   on public.questions (created_at desc);
create index if not exists questions_published_idx on public.questions (answered_at desc) where is_published = true;
create index if not exists questions_ip_idx        on public.questions (ip_hash, created_at);

alter table public.questions enable row level security;   -- политик нет: публичным ролям закрыто
revoke all on public.questions from anon, authenticated;
`
