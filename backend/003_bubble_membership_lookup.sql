-- Run as the owner of public.is_bubble_member. The SQL RETURN form resolves
-- auth.uid() at definition time. Membership reads still use the caller's RLS.
CREATE OR REPLACE FUNCTION public.is_bubble_member(target_bubble_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER
SET search_path = ''
RETURN EXISTS (
  SELECT 1
  FROM public.bubble_members AS m
  WHERE m.bubble_id = target_bubble_id
    AND m.user_id = (SELECT auth.uid())
);
