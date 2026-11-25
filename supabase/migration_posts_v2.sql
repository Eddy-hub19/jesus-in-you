-- Выполнить в Supabase: SQL Editor -> New query -> Run (до деплоя нового кода). Можно запускать повторно.

-- 1. Мягкое удаление, ручные посты, заголовок, блоки ручного поста
alter table public.posts add column if not exists is_hidden boolean not null default false;
alter table public.posts add column if not exists source    text    not null default 'telegram';
alter table public.posts add column if not exists title     text;
alter table public.posts add column if not exists blocks    jsonb;   -- только ручные: [{t:'text',v}|{t:'img',url,path}]

do $$ begin
  alter table public.posts add constraint posts_source_check check (source in ('telegram','manual'));
exception when duplicate_object then null; end $$;

-- 2. Ручные посты не имеют привязки к Telegram. unique (chat_id, message_id) остаётся:
--    значения null в уникальном ключе Postgres допускает.
alter table public.posts alter column chat_id      drop not null;
alter table public.posts alter column message_id   drop not null;
alter table public.posts alter column telegram_url drop not null;

-- 3. RLS: публично читаются только видимые посты; запись только service_role (политик на запись нет).
alter table public.posts enable row level security;
drop policy if exists "public read" on public.posts;
create policy "public read" on public.posts for select using (is_hidden = false);

create index if not exists posts_visible_idx on public.posts (posted_at desc) where is_hidden = false;
