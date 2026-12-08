-- Subscription owners keep read access for data export. Billing writes are server-only.
drop policy "Users manage own subscription" on public.gf_subscriptions;
create policy "Users read own subscriptions"
  on public.gf_subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all on table public.gf_subscriptions from public, anon, authenticated;
grant select on table public.gf_subscriptions to authenticated;
grant select, insert, update, delete on table public.gf_subscriptions to service_role;

-- Old drafts were client-writable. Leave them NULL until independently verified.
alter table public.gf_subscriptions
  add column checkout_amount_clp integer check (checkout_amount_clp > 0),
  drop constraint gf_subscriptions_status_check,
  add constraint gf_subscriptions_status_check
    check (status in ('pending', 'inactive', 'trialing', 'active', 'past_due', 'canceled'));

-- Checkout already records 'pending' both on the draft and on the profile.
alter table public.perfiles
  drop constraint perfiles_subscription_status_check,
  add constraint perfiles_subscription_status_check
    check (subscription_status in ('pending', 'inactive', 'trialing', 'active', 'past_due', 'canceled'));
