-- Community project ONLY. All synthetic accounts, profiles, settings, threads
-- and messages are within one transaction and are rolled back.
begin;
insert into auth.users(id,aud,role,email,encrypted_password,email_confirmed_at,created_at,updated_at)
values ('00000000-0000-4000-8000-00000000ca01','authenticated','authenticated','chat-fixture-a@example.invalid','',now(),now(),now()),
       ('00000000-0000-4000-8000-00000000cb02','authenticated','authenticated','chat-fixture-b@example.invalid','',now(),now(),now()),
       ('00000000-0000-4000-8000-00000000cc03','authenticated','authenticated','chat-fixture-c@example.invalid','',now(),now(),now());
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000ca01","role":"authenticated","is_anonymous":false}',true);
insert into public.member_profiles(username,display_name,is_public) values ('chat_fixture_a','Fixture A',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000cb02","role":"authenticated","is_anonymous":false}',true);
insert into public.member_profiles(username,display_name,is_public) values ('chat_fixture_b','Fixture B',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000cc03","role":"authenticated","is_anonymous":false}',true);
insert into public.member_profiles(username,display_name,is_public) values ('chat_fixture_c','Fixture C',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000ca01","role":"authenticated","is_anonymous":false}',true);
do $$ begin
  begin
    insert into public.member_chat_threads(recipient_id) values ('00000000-0000-4000-8000-00000000cb02');
    raise exception 'test_expected_opt_in_failure';
  exception when insufficient_privilege then null;
  end;
end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000cb02","role":"authenticated","is_anonymous":false}',true);
insert into public.member_chat_settings(accept_requests) values (true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000ca01","role":"authenticated","is_anonymous":false}',true);
insert into public.member_chat_threads(recipient_id) values ('00000000-0000-4000-8000-00000000cb02');
select set_config('chat_test.thread',(select id::text from public.member_chat_threads where requester_id=auth.uid() and recipient_id='00000000-0000-4000-8000-00000000cb02'),true);
do $$ begin
 begin
  insert into public.member_chat_messages(thread_id,body) values (current_setting('chat_test.thread')::uuid,'not accepted yet');
  raise exception 'test_expected_send_denial';
 exception when raise_exception then if sqlerrm<>'chat_not_open' then raise; end if;
 when insufficient_privilege then null;
 end;
 begin
  update public.member_chat_threads set recipient_consent='accepted' where id=current_setting('chat_test.thread')::uuid;
  raise exception 'test_expected_recipient_impersonation_denial';
 exception when raise_exception then if sqlerrm<>'chat_invalid_consent' then raise; end if;
 end;
end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000cb02","role":"authenticated","is_anonymous":false}',true);
update public.member_chat_threads set recipient_consent='accepted' where id=current_setting('chat_test.thread')::uuid;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000ca01","role":"authenticated","is_anonymous":false}',true);
insert into public.member_chat_messages(thread_id,body) values (current_setting('chat_test.thread')::uuid,'fixture message');
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000cc03","role":"authenticated","is_anonymous":false}',true);
do $$ begin
 if exists(select 1 from public.member_chat_threads where id=current_setting('chat_test.thread')::uuid) then raise exception 'outsider_thread_leak'; end if;
 if exists(select 1 from public.member_chat_messages where thread_id=current_setting('chat_test.thread')::uuid) then raise exception 'outsider_message_leak'; end if;
 begin
  insert into public.member_chat_messages(thread_id,body) values (current_setting('chat_test.thread')::uuid,'intruder message');
  raise exception 'test_expected_outsider_denial';
 exception when raise_exception then if sqlerrm<>'chat_not_open' then raise; end if;
 when insufficient_privilege then null;
 end;
 update public.member_chat_threads set recipient_consent='blocked' where id=current_setting('chat_test.thread')::uuid;
 if found then raise exception 'outsider_thread_update'; end if;
end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000cb02","role":"authenticated","is_anonymous":false}',true);
do $$ begin
 if (select count(*) from public.member_chat_messages where thread_id=current_setting('chat_test.thread')::uuid)<>1 then raise exception 'recipient_read_failed'; end if;
end $$;
update public.member_chat_threads set recipient_consent='blocked' where id=current_setting('chat_test.thread')::uuid;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000ca01","role":"authenticated","is_anonymous":false}',true);
do $$ begin
 begin
  insert into public.member_chat_messages(thread_id,body) values (current_setting('chat_test.thread')::uuid,'blocked message');
  raise exception 'test_expected_block_denial';
 exception when raise_exception then if sqlerrm<>'chat_not_open' then raise; end if;
 when insufficient_privilege then null;
 end;
end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000cb02","role":"authenticated","is_anonymous":false}',true);
do $$ begin
 begin
  update public.member_chat_threads set recipient_consent='accepted' where id=current_setting('chat_test.thread')::uuid;
  raise exception 'test_expected_explicit_unblock';
 exception when raise_exception then if sqlerrm<>'chat_invalid_consent' then raise; end if;
 end;
end $$;
update public.member_chat_threads set recipient_consent='pending' where id=current_setting('chat_test.thread')::uuid;
update public.member_chat_threads set recipient_consent='accepted' where id=current_setting('chat_test.thread')::uuid;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-00000000ca01","role":"authenticated","is_anonymous":false}',true);
do $$ begin
 for i in 1..24 loop
  insert into public.member_chat_messages(thread_id,body) values (current_setting('chat_test.thread')::uuid,'fixture rate test');
 end loop;
 begin
  insert into public.member_chat_messages(thread_id,body) values (current_setting('chat_test.thread')::uuid,'beyond limit');
  raise exception 'test_expected_rate_limit';
 exception when raise_exception then if sqlerrm<>'chat_message_limit' then raise; end if;
 end;
end $$;
reset role;
set local role anon;
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ begin
 begin
  perform id from public.member_chat_messages where thread_id=current_setting('chat_test.thread')::uuid;
  raise exception 'guest_message_grant';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;
select 'chat isolation, opt-in, mutual consent, block/unblock, rate limit, anonymous access passed' as result;
rollback;
