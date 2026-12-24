-- Run only against the community project after migration. No fixture survives ROLLBACK.
begin;
insert into auth.users(id,aud,role,email,encrypted_password,email_confirmed_at,created_at,updated_at)
values ('00000000-0000-4000-8000-00000000a901','authenticated','authenticated','member-test-a@example.invalid','',now(),now(),now()),
       ('00000000-0000-4000-8000-00000000b902','authenticated','authenticated','member-test-b@example.invalid','',now(),now(),now());
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000a901","role":"authenticated","is_anonymous":false}',true);
insert into public.member_profiles(username,display_name,is_public) values ('fixture_a901','Test A',true);
insert into public.member_posts(title,body,kind) values ('Fixture approved','Fixture text approved','reflection'),('Fixture pending','Fixture text pending','reflection');
insert into public.member_bookmarks(href,title) values ('/fixture-a','Fixture A');
insert into public.member_journal_vault(salt,iv,ciphertext,version,revision) values (repeat('A',22)||'==',repeat('A',16),repeat('A',24),1,1);
do $$ begin
  if (select count(*) from public.member_journal_vault where user_id=auth.uid())<>1 then raise exception 'owner cannot read diary'; end if;
  begin
    update public.member_posts set status='published' where user_id=auth.uid();
    raise exception 'owner can approve own post';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
update public.member_posts set status='published' where user_id='00000000-0000-4000-8000-00000000a901' and title='Fixture approved';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000b902","role":"authenticated","is_anonymous":false}',true);
insert into public.member_profiles(username,display_name,is_public) values ('fixture_b902','Test B',true);
do $$ begin
  if exists(select 1 from public.member_journal_vault where user_id='00000000-0000-4000-8000-00000000a901') then raise exception 'cross-user diary read'; end if;
  if exists(select 1 from public.member_bookmarks where user_id='00000000-0000-4000-8000-00000000a901') then raise exception 'cross-user bookmark read'; end if;
  if (select count(*) from public.member_posts where user_id='00000000-0000-4000-8000-00000000a901')<>1 then raise exception 'pending visibility failure'; end if;
  update public.member_journal_vault set revision=2 where user_id='00000000-0000-4000-8000-00000000a901';
  if found then raise exception 'cross-user diary update'; end if;
  begin
    insert into public.member_bookmarks(user_id,href,title) values ('00000000-0000-4000-8000-00000000a901','/fixture-b','Forbidden');
    raise exception 'cross-user bookmark write';
  exception when insufficient_privilege then null;
  end;
  insert into public.member_comments(post_id,body) select id,'Pending reply from B' from public.member_posts where user_id='00000000-0000-4000-8000-00000000a901';
  insert into public.member_likes(post_id) select id from public.member_posts where user_id='00000000-0000-4000-8000-00000000a901';
  insert into public.member_follows(target_id) values ('00000000-0000-4000-8000-00000000a901');
end $$;
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin
  if (select count(*) from public.member_posts where user_id='00000000-0000-4000-8000-00000000a901')<>1 then raise exception 'anonymous visibility failure'; end if;
  if exists(select 1 from public.member_comments where user_id='00000000-0000-4000-8000-00000000b902') then raise exception 'pending comment public'; end if;
  begin
    perform * from public.member_journal_vault;
    raise exception 'anon has vault access';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
select 'owner access, cross-account isolation, moderation, guest policy passed' as result;
rollback;
