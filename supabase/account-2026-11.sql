-- SAT Studio: let a student delete their own account (Account page). Safe to run more than once.
-- Deleting the sign-in row also removes that student's saved results, payments and plan (they all
-- reference auth.users with "on delete cascade"). Admin accounts can't be deleted from the app.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if public.is_admin() then raise exception 'Admin accounts cannot be deleted here'; end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
