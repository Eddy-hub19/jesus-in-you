-- Personal data for authenticated visitors. Apply in Supabase before enabling account sync.
-- No changes to existing content or admin tables. Use only a publishable key in clients.
begin;
create table if not exists public.visitor_saved_verses (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  verse_key text not null check (char_length(verse_key) between 1 and 150),
  reference text not null check (char_length(reference) between 1 and 150),
  verse_text text not null check (char_length(verse_text) between 1 and 4000),
  created_at timestamptz not null default now(),
  primary key(user_id, verse_key)
);
create table if not exists public.visitor_learning_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  scope text not null check (scope in ('reading-plan', 'discipleship', 'faith-foundations', 'church-history', 'quiz')),
  item_key text not null check (char_length(item_key) between 1 and 200),
  completed boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key(user_id, scope, item_key)
);
alter table public.visitor_saved_verses enable row level security;
alter table public.visitor_learning_progress enable row level security;
revoke all on public.visitor_saved_verses, public.visitor_learning_progress from public, anon, authenticated;
grant select, insert, update, delete on public.visitor_saved_verses, public.visitor_learning_progress to authenticated;
drop policy if exists visitor_saved_verses_own on public.visitor_saved_verses;
create policy visitor_saved_verses_own on public.visitor_saved_verses for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists visitor_learning_progress_own on public.visitor_learning_progress;
create policy visitor_learning_progress_own on public.visitor_learning_progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
commit;
