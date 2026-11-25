-- Выполнить в Supabase: SQL Editor -> New query -> Run. Можно запускать повторно.
-- Счётчики неудачных входов в админку (общие для всех серверных инстансов).
create table if not exists public.admin_throttle (
  k text primary key,                    -- 'ip:<адрес>' или 'global'
  n int  not null default 0,
  t  timestamptz not null default now()  -- начало окна
);
-- Только service_role: RLS включён, политик нет; публичным ролям доступ закрыт полностью.
alter table public.admin_throttle enable row level security;
revoke all on public.admin_throttle from anon, authenticated;
