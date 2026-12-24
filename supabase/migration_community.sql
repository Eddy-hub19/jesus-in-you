-- Apply ONLY to the standalone christ-in-you-community project (nfzvnazymdxftwqwirja).
-- No tables or data from the existing website / mobile application are modified.
begin;
create table public.community_topics (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('question','prayer')),
  created_at timestamptz not null default now(),
  display_name text check (display_name is null or char_length(display_name) between 1 and 60),
  body text not null check (char_length(body) between 10 and 1500),
  answer text check (answer is null or char_length(answer) <= 20000),
  status text not null default 'pending' check (status in ('pending','published','hidden')),
  ip_hash text not null check (length(ip_hash)=64)
);
create table public.community_comments (
  id bigint generated always as identity primary key,
  topic_id bigint not null references public.community_topics(id) on delete cascade,
  parent_id bigint references public.community_comments(id) on delete cascade,
  created_at timestamptz not null default now(),
  display_name text check (display_name is null or char_length(display_name) between 1 and 60),
  body text not null check (char_length(body) between 2 and 1000),
  status text not null default 'pending' check (status in ('pending','published','hidden')),
  ip_hash text not null check (length(ip_hash)=64),
  check (parent_id is null or parent_id <> id)
);
create index community_topics_status_idx on public.community_topics(status,created_at desc);
create index community_topics_ip_idx on public.community_topics(ip_hash,created_at);
create index community_topics_created_idx on public.community_topics(created_at);
create index community_comments_topic_idx on public.community_comments(topic_id,status,created_at);
create index community_comments_parent_idx on public.community_comments(parent_id);
create index community_comments_ip_idx on public.community_comments(ip_hash,created_at);
create index community_comments_created_idx on public.community_comments(created_at);
alter table public.community_topics enable row level security;
alter table public.community_comments enable row level security;
revoke all on public.community_topics, public.community_comments from public, anon, authenticated;
revoke all on sequence public.community_topics_id_seq, public.community_comments_id_seq from public, anon, authenticated;
grant select,insert,update,delete on public.community_topics, public.community_comments to service_role;
grant usage,select on sequence public.community_topics_id_seq, public.community_comments_id_seq to service_role;
-- Service-only transactional submission; every insert defaults to pending.
create function public.community_submit(p_kind text, p_topic bigint, p_parent bigint, p_name text, p_body text, p_ip text)
returns text language plpgsql security invoker set search_path = '' as $$
declare since_time timestamptz := now() - interval '1 hour';
begin
  if p_kind not in ('question','prayer','comment') or p_kind is null or p_ip is null or length(p_ip) <> 64 then return 'invalid'; end if;
  if p_body is null or length(trim(p_body)) < (case when p_kind='comment' then 2 else 10 end)
    or length(p_body) > (case when p_kind='prayer' then 1500 else 1000 end) or length(coalesce(p_name,'')) > 60 then return 'invalid'; end if;
  -- Single lock serializes the rate check and insert, including concurrent requests.
  perform pg_catalog.pg_advisory_xact_lock(1938207461);
  if (select count(*) from public.community_topics where created_at >= since_time) + (select count(*) from public.community_comments where created_at >= since_time) >= 120 then return 'limited'; end if;
  if p_kind='comment' then
    if (select count(*) from public.community_comments where ip_hash=p_ip and created_at>=since_time)>=8 then return 'limited'; end if;
    if not exists(select 1 from public.community_topics where id=p_topic and status='published') then return 'missing'; end if;
    if p_parent is not null and not exists(select 1 from public.community_comments where id=p_parent and topic_id=p_topic and parent_id is null and status='published') then return 'missing'; end if;
    insert into public.community_comments(topic_id,parent_id,display_name,body,ip_hash) values(p_topic,p_parent,nullif(trim(p_name),''),trim(p_body),p_ip);
  else
    if p_topic is not null or p_parent is not null then return 'invalid'; end if;
    if (select count(*) from public.community_topics where ip_hash=p_ip and created_at>=since_time)>=3 then return 'limited'; end if;
    insert into public.community_topics(kind,display_name,body,ip_hash) values(p_kind,nullif(trim(p_name),''),trim(p_body),p_ip);
  end if;
  return 'ok';
end;
$$;
revoke all on function public.community_submit(text,bigint,bigint,text,text,text) from public,anon,authenticated;
grant execute on function public.community_submit(text,bigint,bigint,text,text,text) to service_role;
commit;
