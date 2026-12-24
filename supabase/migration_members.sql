-- ONLY christ-in-you-community. Existing questions, comments, website and mobile tables are untouched.
begin;
create table public.member_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 60),
  bio text not null default '' check (char_length(bio)<=500),
  avatar smallint not null default 1 check (avatar between 0 and 2),
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.member_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.member_profiles(user_id) on delete cascade default auth.uid(),
  title text not null check (char_length(btrim(title)) between 3 and 120),
  body text not null check (char_length(btrim(body)) between 10 and 6000),
  kind text not null default 'reflection' check (kind in ('reflection','testimony','prayer')),
  status text not null default 'pending' check (status in ('pending','published','hidden')),
  created_at timestamptz not null default now()
);
create table public.member_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.member_posts(id) on delete cascade,
  user_id uuid not null references public.member_profiles(user_id) on delete cascade default auth.uid(),
  body text not null check (char_length(btrim(body)) between 2 and 1000),
  status text not null default 'pending' check (status in ('pending','published','hidden')),
  created_at timestamptz not null default now()
);
create table public.member_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  href text not null check (char_length(href) between 1 and 500 and left(href,1)='/' and left(href,2)<>'//' and href !~ '[[:space:][:cntrl:]]' and position(chr(92) in href)=0),
  title text not null check (char_length(btrim(title)) between 1 and 180),
  created_at timestamptz not null default now(),
  primary key(user_id,href)
);
-- One encrypted vault per member. No titles, dates, scripture or diary prose stored in plaintext.
create table public.member_journal_vault (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  salt text not null check (salt ~ '^[A-Za-z0-9+/]{22}==$'),
  iv text not null check (iv ~ '^[A-Za-z0-9+/]{16}$'),
  ciphertext text not null check (char_length(ciphertext) between 24 and 1400000 and ciphertext ~ '^[A-Za-z0-9+/]+={0,2}$'),
  version smallint not null default 1 check (version=1),
  revision integer not null default 1 check (revision>0)
);
create table public.member_likes (
  user_id uuid not null references public.member_profiles(user_id) on delete cascade default auth.uid(),
  post_id uuid not null references public.member_posts(id) on delete cascade,
  primary key(user_id,post_id)
);
create table public.member_follows (
  user_id uuid not null references public.member_profiles(user_id) on delete cascade default auth.uid(),
  target_id uuid not null references public.member_profiles(user_id) on delete cascade,
  check(user_id<>target_id),
  primary key(user_id,target_id)
);
create index member_posts_feed_idx on public.member_posts(status,created_at desc);
create index member_posts_author_idx on public.member_posts(user_id,created_at desc);
create index member_comments_post_idx on public.member_comments(post_id,status,created_at);
create index member_comments_user_idx on public.member_comments(user_id,created_at);
create index member_likes_post_idx on public.member_likes(post_id);
create index member_follows_target_idx on public.member_follows(target_id);
alter table public.member_profiles enable row level security;
alter table public.member_posts enable row level security;
alter table public.member_comments enable row level security;
alter table public.member_bookmarks enable row level security;
alter table public.member_journal_vault enable row level security;
alter table public.member_likes enable row level security;
alter table public.member_follows enable row level security;
revoke all on public.member_profiles,public.member_posts,public.member_comments,public.member_bookmarks,public.member_journal_vault,public.member_likes,public.member_follows from public,anon,authenticated;
grant select on public.member_profiles,public.member_posts,public.member_comments to anon,authenticated;
grant insert (username,display_name,bio,avatar,is_public),update (username,display_name,bio,avatar,is_public) on public.member_profiles to authenticated;
grant delete on public.member_profiles to authenticated;
grant insert(title,body,kind),update(title,body,kind) on public.member_posts to authenticated;
grant delete on public.member_posts to authenticated;
grant insert(post_id,body) on public.member_comments to authenticated;
grant delete on public.member_comments to authenticated;
grant select,insert,update,delete on public.member_bookmarks,public.member_journal_vault to authenticated;
grant select on public.member_likes,public.member_follows to authenticated;
grant insert(post_id),delete on public.member_likes to authenticated;
grant insert(target_id),delete on public.member_follows to authenticated;
grant all on public.member_profiles,public.member_posts,public.member_comments,public.member_bookmarks,public.member_journal_vault,public.member_likes,public.member_follows to service_role;
create policy profile_public on public.member_profiles for select to anon,authenticated using(is_public);
create policy profile_owner_read on public.member_profiles for select to authenticated using((select auth.uid())=user_id);
create policy profile_insert on public.member_profiles for insert to authenticated with check((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy profile_update on public.member_profiles for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy profile_delete on public.member_profiles for delete to authenticated using((select auth.uid())=user_id);
create policy posts_public on public.member_posts for select to anon,authenticated using(status='published' and exists(select 1 from public.member_profiles p where p.user_id=member_posts.user_id and p.is_public));
create policy posts_owner_read on public.member_posts for select to authenticated using((select auth.uid())=user_id);
create policy posts_insert on public.member_posts for insert to authenticated with check((select auth.uid())=user_id and status='pending' and exists(select 1 from public.member_profiles p where p.user_id=(select auth.uid()) and p.is_public) and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy posts_update on public.member_posts for update to authenticated using((select auth.uid())=user_id and status='pending') with check((select auth.uid())=user_id and status='pending');
create policy posts_delete on public.member_posts for delete to authenticated using((select auth.uid())=user_id);
create policy comments_public on public.member_comments for select to anon,authenticated using(status='published' and exists(select 1 from public.member_posts p join public.member_profiles a on a.user_id=p.user_id where p.id=member_comments.post_id and p.status='published' and a.is_public) and exists(select 1 from public.member_profiles a where a.user_id=member_comments.user_id and a.is_public));
create policy comments_owner_read on public.member_comments for select to authenticated using((select auth.uid())=user_id);
create policy comments_insert on public.member_comments for insert to authenticated with check((select auth.uid())=user_id and status='pending' and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false' and exists(select 1 from public.member_profiles a where a.user_id=(select auth.uid()) and a.is_public) and exists(select 1 from public.member_posts p join public.member_profiles a on a.user_id=p.user_id where p.id=member_comments.post_id and p.status='published' and a.is_public));
create policy comments_delete on public.member_comments for delete to authenticated using((select auth.uid())=user_id);
create policy bookmarks_owner on public.member_bookmarks for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy journal_owner on public.member_journal_vault for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
-- Likes and subscriptions themselves are private; no exposure of who follows whom or inferred religious reading interests.
create policy likes_read on public.member_likes for select to authenticated using((select auth.uid())=user_id);
create policy likes_insert on public.member_likes for insert to authenticated with check((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false' and exists(select 1 from public.member_posts p join public.member_profiles a on a.user_id=p.user_id where p.id=member_likes.post_id and p.status='published' and a.is_public));
create policy likes_delete on public.member_likes for delete to authenticated using((select auth.uid())=user_id);
create policy follows_read on public.member_follows for select to authenticated using((select auth.uid())=user_id);
create policy follows_insert on public.member_follows for insert to authenticated with check((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false' and exists(select 1 from public.member_profiles p where p.user_id=member_follows.target_id and p.is_public));
create policy follows_delete on public.member_follows for delete to authenticated using((select auth.uid())=user_id);
-- Enforce modest quotas at the server, not just in the UI. Serializes writes per owner.
create function public.member_write_limit() returns trigger language plpgsql security invoker set search_path='' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.user_id::text || tg_table_name,0));
  if tg_table_name='member_posts' then
    if (select count(*) from public.member_posts where user_id=new.user_id and created_at>=now()-interval '1 hour')>=5 then raise exception 'post_limit'; end if;
  elsif tg_table_name='member_comments' then
    if (select count(*) from public.member_comments where user_id=new.user_id and created_at>=now()-interval '1 hour')>=15 then raise exception 'comment_limit'; end if;
  elsif tg_table_name='member_bookmarks' then
    if (select count(*) from public.member_bookmarks where user_id=new.user_id)>=300 then raise exception 'bookmark_limit'; end if;
  elsif tg_table_name='member_follows' then
    if (select count(*) from public.member_follows where user_id=new.user_id)>=300 then raise exception 'follow_limit'; end if;
  elsif tg_table_name='member_likes' then
    if (select count(*) from public.member_likes where user_id=new.user_id)>=1000 then raise exception 'like_limit'; end if;
  end if;
  return new;
end $$;
revoke all on function public.member_write_limit() from public,anon,authenticated;
create trigger member_posts_limit before insert on public.member_posts for each row execute function public.member_write_limit();
create trigger member_comments_limit before insert on public.member_comments for each row execute function public.member_write_limit();
create trigger member_bookmarks_limit before insert on public.member_bookmarks for each row execute function public.member_write_limit();
create trigger member_follows_limit before insert on public.member_follows for each row execute function public.member_write_limit();
create trigger member_likes_limit before insert on public.member_likes for each row execute function public.member_write_limit();
commit;
