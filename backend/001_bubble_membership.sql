-- Run once as the owner of the public tables in the Neon SQL Editor.
-- Existing RLS stays in effect for all direct Data API queries.
begin;

create schema bubble_private;
revoke all on schema bubble_private from public, authenticated;

create table bubble_private.invites (
  bubble_id uuid references public.bubbles on delete cascade,
  user_id uuid references public.users on delete cascade,
  primary key (bubble_id, user_id)
);
create index invites_by_user on bubble_private.invites (user_id, bubble_id);
alter table bubble_private.invites enable row level security;

-- Creating a Bubble always joins its creator. Derive both IDs from the
-- session and avoid a separate client-side INSERT ... RETURNING read.
create function public.create_owned_bubble(
  p_name text, p_details text, p_private boolean, p_color text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  created uuid := gen_random_uuid();
begin
  if actor is null then raise exception 'Sign in to create a Bubble.'; end if;
  insert into public.bubbles (bubble_id, owner_id, name, details, is_private, color)
    values (created, actor, trim(p_name), nullif(trim(p_details), ''), p_private, p_color);
  insert into public.bubble_members (bubble_id, user_id) values (created, actor);
  return created;
end;
$$;

-- Serialize membership changes with owner edits and deletion.
create function bubble_private.require_owner(p_bubble uuid)
returns void language plpgsql set search_path = '' as $$
begin
  perform 1 from public.bubbles
    where bubble_id = p_bubble and owner_id = auth.uid() for update;
  if not found then raise exception 'Only the Bubble owner can do that.'; end if;
end;
$$;

-- The auth email is the account identity. A user can edit public.users.email.
create function public.manage_bubble_email(p_bubble uuid, p_email text, p_invite boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
begin
  perform bubble_private.require_owner(p_bubble);
  select u.id into target from public.users u
    join neon_auth."user" a on a.id = u.id
    where lower(a.email) = lower(trim(p_email));
  if not found then raise exception 'No completed account matches that email.'; end if;
  if exists (select from public.bubble_members where bubble_id = p_bubble and user_id = target)
    then raise exception 'Already a member.'; end if;

  if p_invite then
    insert into bubble_private.invites values (p_bubble, target) on conflict do nothing;
    if not found then raise exception 'Invitation already pending.'; end if;
  else
    insert into public.bubble_members (bubble_id, user_id) values (p_bubble, target);
  end if;
end;
$$;

create function public.bubble_roster(p_bubble uuid)
returns table (user_id uuid, first_name text, last_name text, email text, pending boolean)
language sql stable security definer set search_path = '' as $$
  select u.id, u.first_name::text, u.last_name::text, a.email::text, r.pending
  from public.bubbles b
  join (
    select bubble_id, user_id, false as pending from public.bubble_members
    union all
    select bubble_id, user_id, true from bubble_private.invites
  ) r on r.bubble_id = b.bubble_id
  join public.users u on u.id = r.user_id
  join neon_auth."user" a on a.id = u.id
  where b.bubble_id = p_bubble and b.owner_id = auth.uid()
  order by r.pending, u.first_name, u.last_name;
$$;

create function public.remove_bubble_user(p_bubble uuid, p_user uuid, p_pending boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform bubble_private.require_owner(p_bubble);
  if p_pending then
    delete from bubble_private.invites where bubble_id = p_bubble and user_id = p_user;
  else
    if p_user = auth.uid() then raise exception 'Use the mobile app to leave.'; end if;
    delete from public.bubble_members where bubble_id = p_bubble and user_id = p_user;
  end if;
  if not found then raise exception 'The roster has changed. Refresh and try again.'; end if;
end;
$$;

create function public.respond_bubble_invite(p_bubble uuid, p_accept boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from bubble_private.invites where bubble_id = p_bubble and user_id = auth.uid();
  if not found then raise exception 'This invitation is no longer available.'; end if;
  if p_accept then
    insert into public.bubble_members (bubble_id, user_id)
      values (p_bubble, auth.uid()) on conflict do nothing;
  end if;
end;
$$;

-- Only joined Bubbles and personal invitations. Never return a roster to
-- a pending invitee, or another user's contact details to a member.
create function public.my_bubbles()
returns table (bubble_id uuid, name text, details text, color text,
               is_private boolean, is_owner boolean, pending boolean, members jsonb)
language sql stable security definer set search_path = '' as $$
  select b.bubble_id, b.name, b.details, b.color, b.is_private, b.owner_id = auth.uid(),
    mine.pending, case when mine.pending then '[]'::jsonb else (
      select jsonb_agg(jsonb_build_object(
        'user_id', u.id, 'first_name', u.first_name, 'last_name', u.last_name
      ) order by u.first_name, u.last_name, u.id)
      from public.bubble_members m join public.users u on u.id = m.user_id
      where m.bubble_id = b.bubble_id
    ) end
  from (
    select bubble_id, false as pending from public.bubble_members where user_id = auth.uid()
    union all
    select bubble_id, true from bubble_private.invites where user_id = auth.uid()
  ) mine join public.bubbles b on b.bubble_id = mine.bubble_id
  order by b.name, b.bubble_id;
$$;

-- Direct public joins are also allowed by the existing memberships_join policy.
create function bubble_private.clear_invite() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from bubble_private.invites where bubble_id = new.bubble_id and user_id = new.user_id;
  return new;
end;
$$;
create trigger clear_invite after insert on public.bubble_members
  for each row execute function bubble_private.clear_invite();

revoke execute on all functions in schema bubble_private from public, authenticated;
revoke execute on function public.create_owned_bubble(text,text,boolean,text),
  public.manage_bubble_email(uuid,text,boolean), public.bubble_roster(uuid),
  public.remove_bubble_user(uuid,uuid,boolean), public.respond_bubble_invite(uuid,boolean),
  public.my_bubbles() from public;
grant execute on function public.create_owned_bubble(text,text,boolean,text),
  public.manage_bubble_email(uuid,text,boolean), public.bubble_roster(uuid),
  public.remove_bubble_user(uuid,uuid,boolean), public.respond_bubble_invite(uuid,boolean),
  public.my_bubbles() to authenticated;

commit;
