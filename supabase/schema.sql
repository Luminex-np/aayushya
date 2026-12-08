-- AAYUSHYA database for Supabase.
-- Run once: Supabase dashboard > SQL Editor > New query > paste this file > Run.

-- Who may use the site: only the two of you.
create table if not exists public.members (
  user_id uuid primary key references auth.users on delete cascade,
  name    text not null unique check (name in ('aayush', 'sandhya'))
);

-- All site content (memories, chapters, letters, settings...), one row per document.
create table if not exists public.docs (
  coll       text not null,
  id         text not null,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (coll, id)
);

-- Bodies of letters that are still sealed. Readable early only by the person who wrote them.
create table if not exists public.sealed (
  id        text primary key,
  body      text not null default '',
  author    uuid not null default auth.uid() references auth.users on delete cascade,
  unlock_at timestamptz not null
);

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.members where user_id = auth.uid()) $$;

alter table public.members enable row level security;
alter table public.docs    enable row level security;
alter table public.sealed  enable row level security;

drop policy if exists "members read"  on public.members;
create policy "members read"  on public.members for select to authenticated using (user_id = auth.uid() or public.is_member());

drop policy if exists "docs read"     on public.docs;
drop policy if exists "docs insert"   on public.docs;
drop policy if exists "docs update"   on public.docs;
drop policy if exists "docs delete"   on public.docs;
create policy "docs read"   on public.docs for select to authenticated using (public.is_member());
create policy "docs insert" on public.docs for insert to authenticated with check (public.is_member());
create policy "docs update" on public.docs for update to authenticated using (public.is_member()) with check (public.is_member());
create policy "docs delete" on public.docs for delete to authenticated using (public.is_member());

drop policy if exists "sealed read"   on public.sealed;
drop policy if exists "sealed insert" on public.sealed;
drop policy if exists "sealed update" on public.sealed;
drop policy if exists "sealed delete" on public.sealed;
create policy "sealed read"   on public.sealed for select to authenticated using (public.is_member() and (author = auth.uid() or now() >= unlock_at));
create policy "sealed insert" on public.sealed for insert to authenticated with check (public.is_member() and author = auth.uid());
create policy "sealed update" on public.sealed for update to authenticated using (author = auth.uid()) with check (author = auth.uid());
create policy "sealed delete" on public.sealed for delete to authenticated using (author = auth.uid());

-- Photos and videos: a private bucket only members can read or add to.
insert into storage.buckets (id, name, public) values ('media', 'media', false) on conflict (id) do nothing;
drop policy if exists "media read"   on storage.objects;
drop policy if exists "media insert" on storage.objects;
drop policy if exists "media delete" on storage.objects;
create policy "media read"   on storage.objects for select to authenticated using (bucket_id = 'media' and public.is_member());
create policy "media insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_member());
create policy "media delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_member());

-- Live updates: when one of you changes something, the other sees it without reloading.
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;
