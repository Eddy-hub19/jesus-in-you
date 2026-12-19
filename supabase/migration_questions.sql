create table if not exists public.questions (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  name         text,
  show_name    boolean not null default false,
  question     text not null,
  answer       text,
  answered_at  timestamptz,
  is_published boolean not null default false,
  ip_hash      text
);
create index if not exists questions_created_idx   on public.questions (created_at desc);
create index if not exists questions_published_idx on public.questions (answered_at desc) where is_published = true;
create index if not exists questions_ip_idx        on public.questions (ip_hash, created_at);

alter table public.questions enable row level security;
revoke all on public.questions from anon, authenticated;
