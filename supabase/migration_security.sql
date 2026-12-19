create table if not exists public.admin_throttle (
  k text primary key,
  n int  not null default 0,
  t  timestamptz not null default now()
);
alter table public.admin_throttle enable row level security;
revoke all on public.admin_throttle from anon, authenticated;
