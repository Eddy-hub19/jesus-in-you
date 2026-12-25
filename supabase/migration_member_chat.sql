-- Website community project ONLY. Additive private correspondence; no modifications
-- of existing content, accounts, auth settings, diary, or public feed policies.
create schema member_chat_internal;
revoke all on schema member_chat_internal from public, anon, authenticated;

create table public.member_chat_settings (
 user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 accept_requests boolean not null default false
);
create table public.member_chat_threads (
 id uuid primary key default gen_random_uuid(),
 requester_id uuid not null default auth.uid() references public.member_profiles(user_id) on delete cascade,
 recipient_id uuid not null references public.member_profiles(user_id) on delete cascade,
 requester_consent text not null default 'accepted' check (requester_consent in ('pending','accepted','blocked')),
 recipient_consent text not null default 'pending' check (recipient_consent in ('pending','accepted','blocked')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check (requester_id <> recipient_id)
);
create unique index member_chat_unique_pair on public.member_chat_threads(least(requester_id,recipient_id), greatest(requester_id,recipient_id));
create index member_chat_threads_requester_idx on public.member_chat_threads(requester_id,updated_at desc,id);
create index member_chat_threads_recipient_idx on public.member_chat_threads(recipient_id,updated_at desc,id);
create index member_chat_threads_request_limit_idx on public.member_chat_threads(requester_id,created_at desc);
create table public.member_chat_messages (
 id uuid primary key default gen_random_uuid(),
 thread_id uuid not null references public.member_chat_threads(id) on delete cascade,
 sender_id uuid not null default auth.uid() references public.member_profiles(user_id) on delete cascade,
 body text not null check (char_length(btrim(body)) between 1 and 2000),
 created_at timestamptz not null default now()
);
create index member_chat_messages_thread_idx on public.member_chat_messages(thread_id,created_at desc,id desc);
create index member_chat_messages_sender_idx on public.member_chat_messages(sender_id,created_at desc);

alter table public.member_chat_settings enable row level security;
alter table public.member_chat_threads enable row level security;
alter table public.member_chat_messages enable row level security;
revoke all on public.member_chat_settings,public.member_chat_threads,public.member_chat_messages from public, anon, authenticated;
grant select on public.member_chat_settings,public.member_chat_threads,public.member_chat_messages to authenticated;
grant insert(accept_requests),update(accept_requests) on public.member_chat_settings to authenticated;
grant insert(recipient_id),update(requester_consent,recipient_consent) on public.member_chat_threads to authenticated;
grant insert(thread_id,body) on public.member_chat_messages to authenticated;
-- The existing service role is not used by the member UI; database infrastructure
-- administrators can access stored messages. These are not end-to-end encrypted.

create policy chat_settings_read on public.member_chat_settings for select to authenticated
 using (coalesce((select auth.jwt()->>'is_anonymous'),'false')='false' and
 ((select auth.uid())=user_id or (accept_requests and exists(
 select 1 from public.member_profiles p where p.user_id=member_chat_settings.user_id and p.is_public))));
create policy chat_settings_insert on public.member_chat_settings for insert to authenticated
 with check ((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy chat_settings_update on public.member_chat_settings for update to authenticated
 using ((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false')
 with check ((select auth.uid())=user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');

create policy chat_threads_read on public.member_chat_threads for select to authenticated
 using (coalesce((select auth.jwt()->>'is_anonymous'),'false')='false' and
 ((select auth.uid())=requester_id or (select auth.uid())=recipient_id));
create policy chat_threads_request on public.member_chat_threads for insert to authenticated
 with check ((select auth.uid())=requester_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false'
 and requester_consent='accepted' and recipient_consent='pending'
 and exists(select 1 from public.member_profiles p where p.user_id=member_chat_threads.requester_id and p.is_public)
 and exists(select 1 from public.member_profiles p where p.user_id=member_chat_threads.recipient_id and p.is_public)
 and exists(select 1 from public.member_chat_settings s where s.user_id=member_chat_threads.recipient_id and s.accept_requests));
create policy chat_threads_update on public.member_chat_threads for update to authenticated
 using (coalesce((select auth.jwt()->>'is_anonymous'),'false')='false' and ((select auth.uid())=requester_id or (select auth.uid())=recipient_id))
 with check (coalesce((select auth.jwt()->>'is_anonymous'),'false')='false' and ((select auth.uid())=requester_id or (select auth.uid())=recipient_id));

create policy chat_messages_read on public.member_chat_messages for select to authenticated
 using (coalesce((select auth.jwt()->>'is_anonymous'),'false')='false' and exists(
 select 1 from public.member_chat_threads t where t.id=member_chat_messages.thread_id
 and ((select auth.uid())=t.requester_id or (select auth.uid())=t.recipient_id)));
create policy chat_messages_send on public.member_chat_messages for insert to authenticated
 with check ((select auth.uid())=sender_id and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false'
 and exists(select 1 from public.member_chat_threads t where t.id=member_chat_messages.thread_id
 and ((select auth.uid())=t.requester_id or (select auth.uid())=t.recipient_id)
 and t.requester_consent='accepted' and t.recipient_consent='accepted'));

-- All guards are invoker functions in a non-exposed schema. No privileged RPC.
create function member_chat_internal.guard_thread() returns trigger
 language plpgsql security invoker set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or coalesce(auth.jwt()->>'is_anonymous','false')<>'false' then raise exception 'chat_auth_required'; end if;
 if tg_op='INSERT' then
  if actor<>new.requester_id then raise exception 'chat_invalid_sender'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('member_chat_request:'||actor::text,0));
  if (select count(*) from public.member_chat_threads where requester_id=actor and created_at>=now()-interval '1 day')>=8 then
   raise exception 'chat_request_limit';
  end if;
  if (select count(*) from public.member_chat_threads where requester_id=actor)>=200 then raise exception 'chat_thread_limit'; end if;
  return new;
 end if;
 if new.id<>old.id or new.requester_id<>old.requester_id or new.recipient_id<>old.recipient_id or new.created_at<>old.created_at then
  raise exception 'chat_immutable_participants';
 end if;
 if actor=old.requester_id then
  if new.recipient_consent<>old.recipient_consent or (old.requester_consent='blocked' and new.requester_consent='accepted') then
   raise exception 'chat_invalid_consent';
  end if;
 elsif actor=old.recipient_id then
  if new.requester_consent<>old.requester_consent or (old.recipient_consent='blocked' and new.recipient_consent='accepted') then
   raise exception 'chat_invalid_consent';
  end if;
 else raise exception 'chat_not_participant';
 end if;
 new.updated_at:=now();
 return new;
end $$;
revoke all on function member_chat_internal.guard_thread() from public, anon, authenticated;
create trigger guard_member_chat_thread before insert or update on public.member_chat_threads
 for each row execute function member_chat_internal.guard_thread();

create function member_chat_internal.guard_message() returns trigger
 language plpgsql security invoker set search_path='' as $$
declare actor uuid:=auth.uid(); pair public.member_chat_threads%rowtype;
begin
 if actor is null or actor<>new.sender_id or coalesce(auth.jwt()->>'is_anonymous','false')<>'false' then raise exception 'chat_auth_required'; end if;
 -- Serialize writes per sender and lock the consent row: a send cannot race
 -- past a concurrently committed block. SELECT is still subject to caller RLS.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('member_chat_message:'||actor::text,0));
 select * into pair from public.member_chat_threads where id=new.thread_id for update;
 if not found or (pair.requester_id<>actor and pair.recipient_id<>actor)
    or pair.requester_consent<>'accepted' or pair.recipient_consent<>'accepted' then
  raise exception 'chat_not_open';
 end if;
 if (select count(*) from public.member_chat_messages where sender_id=actor and created_at>=now()-interval '1 minute')>=25
 or (select count(*) from public.member_chat_messages where sender_id=actor and created_at>=now()-interval '1 day')>=200 then
  raise exception 'chat_message_limit';
 end if;
 -- Last activity for inbox sorting, without changing consent.
 update public.member_chat_threads set requester_consent=pair.requester_consent where id=pair.id;
 return new;
end $$;
revoke all on function member_chat_internal.guard_message() from public, anon, authenticated;
create trigger guard_member_chat_message before insert on public.member_chat_messages
 for each row execute function member_chat_internal.guard_message();
