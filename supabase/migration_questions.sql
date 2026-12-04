-- Выполнить в Supabase: SQL Editor -> New query -> Run. Можно запускать повторно.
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
