-- Preserve signup with the profile defaults and keep plan changes server-side.
-- Account deletion uses the auth.users cascade; users do not delete profiles directly.
drop policy "Users own profile" on public.perfiles;

create policy "Users read own profile"
  on public.perfiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users insert own free profile"
  on public.perfiles for insert to authenticated
  with check (
    (select auth.uid()) = id
    and plan = 'gratuito'
    and subscription_status = 'inactive'
    and subscription_id is null
    and payment_provider is null
  );

-- The guard from 0018 still protects plan and subscription columns on update.
create policy "Users update own profile"
  on public.perfiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
