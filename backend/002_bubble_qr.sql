-- Run after 001_bubble_membership.sql. A QR code is a reusable invitation.
begin;

create table bubble_private.join_codes (
  bubble_id uuid primary key references public.bubbles on delete cascade,
  token uuid not null unique default gen_random_uuid()
);
alter table bubble_private.join_codes enable row level security;

create function public.bubble_join_code(p_bubble uuid, p_replace boolean)
returns uuid language plpgsql security definer set search_path = '' as $$
begin
  perform bubble_private.require_owner(p_bubble);
  if p_replace then
    delete from bubble_private.join_codes where bubble_id = p_bubble;
  end if;
  insert into bubble_private.join_codes (bubble_id) values (p_bubble) on conflict do nothing;
  return (select token from bubble_private.join_codes where bubble_id = p_bubble);
end;
$$;

-- Lock the Bubble before checking the token so removal, rotation, and
-- joining cannot race to grant access using an invalidated code.
create function public.join_bubble_code(p_token uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to join.'; end if;
  select b.bubble_id into target from public.bubbles b
    join bubble_private.join_codes c using (bubble_id)
    where c.token = p_token for update of b;
  if target is null or not exists (
    select from bubble_private.join_codes where bubble_id = target and token = p_token
  ) then raise exception 'This QR code is no longer valid.'; end if;
  insert into public.bubble_members (bubble_id, user_id)
    values (target, auth.uid()) on conflict do nothing;
  return target;
end;
$$;

create function bubble_private.invalidate_code() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from bubble_private.join_codes where bubble_id = old.bubble_id;
  return null;
end;
$$;
create trigger invalidate_on_privacy_change after update of is_private on public.bubbles
  for each row when (old.is_private <> new.is_private)
  execute function bubble_private.invalidate_code();

-- A voluntary departure leaves printed invitations usable. Owner removals
-- invalidate the code to keep a removed member from immediately rejoining.
create trigger invalidate_on_removal after delete on public.bubble_members
  for each row when (old.user_id <> auth.uid())
  execute function bubble_private.invalidate_code();

revoke execute on function bubble_private.invalidate_code() from public, authenticated;
revoke execute on function public.bubble_join_code(uuid,boolean), public.join_bubble_code(uuid) from public;
grant execute on function public.bubble_join_code(uuid,boolean), public.join_bubble_code(uuid) to authenticated;

commit;
