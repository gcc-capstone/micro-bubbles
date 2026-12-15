-- Disposable local Postgres only. Mirror the relevant Neon identity and RLS.
create role authenticated;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('test.uid', true), '')::uuid
$$;
-- The Data API role can execute the bound function but cannot look it up by name.
revoke usage on schema auth from authenticated;
create schema neon_auth;
create table neon_auth."user" (id uuid primary key, email text unique);
create table public.users (
  id uuid default auth.uid() primary key references neon_auth."user",
  first_name varchar(50), last_name varchar(50), email text unique
);
create table public.bubbles (
  bubble_id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.users,
  name text not null check (name ~ '[^[:space:]]'), details text,
  is_private boolean not null default true,
  color text not null default '#FFFFFF' check (color ~ '^#[0-9A-Fa-f]{6}$')
);
create table public.bubble_members (
  bubble_id uuid references public.bubbles on delete cascade,
  user_id uuid default auth.uid() references public.users on delete cascade,
  primary key (bubble_id, user_id)
);
grant select, insert, update, delete on all tables in schema public to authenticated;
alter table public.users enable row level security;
alter table public.bubbles enable row level security;
alter table public.bubble_members enable row level security;
create policy users_self on public.users for select to authenticated using (id = auth.uid());
create function public.is_bubble_member(target_bubble_id uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (select from public.bubble_members where bubble_id = target_bubble_id and user_id = auth.uid())
$$;
create policy bubbles_owner on public.bubbles for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy bubbles_read_member on public.bubbles for select to authenticated using (is_bubble_member(bubble_id));
create policy bubbles_read_public on public.bubbles for select to authenticated using (not is_private);
create policy memberships_join on public.bubble_members for insert to authenticated
  with check (user_id = auth.uid() and exists (select from public.bubbles b
    where b.bubble_id = bubble_members.bubble_id and (not b.is_private or b.owner_id = auth.uid())));
create policy memberships_leave on public.bubble_members for delete to authenticated using (user_id = auth.uid());
create policy memberships_read_own on public.bubble_members for select to authenticated using (user_id = auth.uid());

insert into neon_auth."user" select gen_random_uuid(), who || '@example.org'
  from unnest(array['owner', 'member', 'other']) who;
insert into public.users select id, split_part(email,'@',1), 'Test', email from neon_auth."user";
