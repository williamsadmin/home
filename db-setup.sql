-- Account functions used by Home, which is where the account itself is
-- managed for every Williams Administration app. Safe to run more than once.

-- Deletes the logged-in user's login. Every app's tables reference
-- auth.users with "on delete cascade", so this removes all their data in
-- Keeper, Fuel, To Do and Gift too. Gift sharing is by email (not linked to
-- the login), so their place on lists others shared with them is removed
-- here as well. Replaces the version first set up by Keeper's db-setup.sql.
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  my_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if auth.uid() is null then
    raise exception 'Not logged in';
  end if;
  if to_regclass('public.gift_list_members') is not null and my_email <> '' then
    execute 'delete from public.gift_list_members where email = $1' using my_email;
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;

notify pgrst, 'reload schema';
