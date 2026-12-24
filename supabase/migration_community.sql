-- Run only against the existing website database, after migration_questions.sql.
-- Existing questions and private prayer journals are not published or copied.
begin;
alter table public.questions add column if not exists discussion_consent boolean not null default false;

create table if not exists public.community_prayers (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  display_name text check (display_name is null or char_length(display_name) between 1 and 60),
  body text not null check (char_length(body) between 10 and 1500),
  status text not null default 'pending' check (status in ('pending','published','hidden')),
  ip_hash text not null
);
create table if not exists public.community_comments (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  question_id bigint references public.questions(id) on delete cascade,
  prayer_id bigint references public.community_prayers(id) on delete cascade,
  parent_id bigint references public.community_comments(id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 60),
  body text not null check (char_length(body) between 2 and 1000),
  status text not null default 'pending' check (status in ('pending','published','hidden')),
  ip_hash text not null,
  constraint community_comment_one_topic check (num_nonnulls(question_id, prayer_id) = 1),
  constraint community_comment_not_self check (parent_id is null or parent_id <> id)
);
create index if not exists community_prayers_status_idx on public.community_prayers(status,created_at desc);
create index if not exists community_prayers_ip_idx on public.community_prayers(ip_hash,created_at);
create index if not exists community_comments_question_idx on public.community_comments(question_id,status,created_at);
create index if not exists community_comments_prayer_idx on public.community_comments(prayer_id,status,created_at);
create index if not exists community_comments_parent_idx on public.community_comments(parent_id);
create index if not exists community_comments_status_idx on public.community_comments(status,created_at);
create index if not exists community_comments_ip_idx on public.community_comments(ip_hash,created_at);

alter table public.community_prayers enable row level security;
alter table public.community_comments enable row level security;
revoke all on public.community_prayers, public.community_comments from public, anon, authenticated;
revoke all on sequence public.community_prayers_id_seq, public.community_comments_id_seq from public, anon, authenticated;
grant select,insert,update,delete on public.community_prayers, public.community_comments to service_role;
grant usage,select on sequence public.community_prayers_id_seq, public.community_comments_id_seq to service_role;
commit;
