-- Выполнить в Supabase: SQL Editor -> New query -> Run

create table if not exists public.site_texts (
  key        text primary key,
  value      text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id             bigint generated always as identity primary key,
  chat_id        bigint not null,
  message_id     bigint not null,
  media_group_id text,
  text_html      text not null default '',
  media          jsonb not null default '[]'::jsonb,   -- [{type, url, width, height}]
  telegram_url   text not null,
  posted_at      timestamptz not null,
  edited_at      timestamptz,
  unique (chat_id, message_id)
);
create index if not exists posts_posted_at_idx on public.posts (posted_at desc);
create index if not exists posts_media_group_idx on public.posts (media_group_id) where media_group_id is not null;

-- RLS: публичное чтение, запись только service_role (он обходит RLS; политик на запись нет).
alter table public.site_texts enable row level security;
alter table public.posts      enable row level security;
drop policy if exists "public read" on public.site_texts;
drop policy if exists "public read" on public.posts;
create policy "public read" on public.site_texts for select using (true);
create policy "public read" on public.posts      for select using (true);

-- Публичный бакет: чтение по ссылке всем, загрузка только с сервера (политик на запись нет).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('telegram-media', 'telegram-media', true, 20971520,
        array['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','video/webm'])
on conflict (id) do update set public = true;
