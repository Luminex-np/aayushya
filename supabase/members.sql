-- Run after creating your two users (Authentication > Users > Add user > Create new user, tick "Auto Confirm User").
-- Replace the two emails with the ones you used, then Run.
insert into public.members (user_id, name)
select id, 'aayush' from auth.users where email = 'AAYUSH_EMAIL_HERE'
on conflict (user_id) do update set name = excluded.name;

insert into public.members (user_id, name)
select id, 'sandhya' from auth.users where email = 'SANDHYA_EMAIL_HERE'
on conflict (user_id) do update set name = excluded.name;

select m.name, u.email from public.members m join auth.users u on u.id = m.user_id;   -- should list both of you
