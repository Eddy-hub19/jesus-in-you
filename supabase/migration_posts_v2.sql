
alter table public.posts add column if not exists is_hidden boolean not null default false;
alter table public.posts add column if not exists source    text    not null default 'telegram';
alter table public.posts add column if not exists title     text;
alter table public.posts add column if not exists blocks    jsonb;

do $$ begin
  alter table public.posts add constraint posts_source_check check (source in ('telegram','manual'));
exception when duplicate_object then null; end $$;

alter table public.posts alter column chat_id      drop not null;
alter table public.posts alter column message_id   drop not null;
alter table public.posts alter column telegram_url drop not null;

alter table public.posts enable row level security;
drop policy if exists "public read" on public.posts;
create policy "public read" on public.posts for select using (is_hidden = false);

create index if not exists posts_visible_idx on public.posts (posted_at desc) where is_hidden = false;
