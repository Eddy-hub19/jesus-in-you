-- Private support inbox. Anonymous/authenticated visitors may INSERT only the five form fields.
create schema if not exists site_support_private;
revoke all on schema site_support_private from public, anon, authenticated;
create table public.site_support_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reply_email text not null check (char_length(reply_email) between 5 and 254 and reply_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  category text not null check (category in ('bug','account','media','accessibility','idea','other')),
  subject text not null check (char_length(btrim(subject)) between 3 and 120),
  message text not null check (char_length(btrim(message)) between 10 and 2500),
  page_path text check (page_path is null or (char_length(page_path) between 1 and 200 and page_path ~ '^/[^?#[:space:]]*$' and page_path !~ '^//')),
  status text not null default 'new' check (status in ('new','in_progress','resolved'))
);
create index site_support_email_created on public.site_support_requests (reply_email,created_at desc);
create index site_support_created on public.site_support_requests (created_at desc);
alter table public.site_support_requests enable row level security;
revoke all on table public.site_support_requests from public, anon, authenticated;
grant insert (reply_email, category, subject, message, page_path) on public.site_support_requests to anon, authenticated;
create policy support_submit on public.site_support_requests for insert to anon, authenticated with check (status='new');
-- This private trigger function is not an RPC. Limit writes even when callers bypass the UI.
create function site_support_private.limit_request() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.reply_email := pg_catalog.lower(pg_catalog.btrim(new.reply_email));
  new.subject := pg_catalog.btrim(new.subject);
  new.message := pg_catalog.btrim(new.message);
  -- Avoid simultaneous requests racing the limit. No IP or extra personal data is collected.
  perform pg_catalog.pg_advisory_xact_lock(143850611, 8625);
  if (select count(*) from public.site_support_requests where reply_email=new.reply_email and created_at > now()-interval '15 minutes') >= 3
     or (select count(*) from public.site_support_requests where created_at > now()-interval '1 hour') >= 60 then
    raise exception 'Support request limit reached';
  end if;
  return new;
end;
$$;
revoke all on function site_support_private.limit_request() from public, anon, authenticated;
create trigger site_support_limit before insert on public.site_support_requests for each row execute function site_support_private.limit_request();
