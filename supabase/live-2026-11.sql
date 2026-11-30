-- Live numbers for the owner's bar at the bottom of the app. Read-only, admins only.
create or replace function public.admin_live() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_day date := (now() at time zone 'Asia/Tashkent')::date;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return jsonb_build_object(
    'active_now', (select count(distinct vid) from public.events where at >= now() - interval '5 minutes'),
    'testing_now', (select count(distinct vid) from public.events where name = 'test_start' and at >= now() - interval '30 minutes'),
    'visitors_today', (select count(distinct vid) from public.events where day = v_day and name in ('visit', 'landing')),
    'test_starts_today', (select count(*) from public.events where day = v_day and name = 'test_start'),
    'tests_done_today', (select count(*) from public.events where day = v_day and name = 'test_done'),
    'signups_today', (select count(*) from public.events where day = v_day and name = 'signup'),
    'students_total', (select count(*) from public.students));
end;
$$;
revoke all on function public.admin_live() from public, anon;
grant execute on function public.admin_live() to authenticated;
