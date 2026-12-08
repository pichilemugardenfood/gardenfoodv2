begin;

-- Keep the plan server-controlled on profile creation as well as updates.
-- Registration and email confirmation omit these fields and use the defaults.
create or replace function public.bloquea_cambio_plan_perfiles()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if coalesce(new.plan, 'gratuito') <> 'gratuito'
      or coalesce(new.subscription_status, 'inactive') <> 'inactive'
      or new.subscription_id is not null
      or new.payment_provider is not null then
      raise exception 'Las columnas de plan y suscripcion solo pueden cambiar via servidor';
    end if;
  elsif new.plan is distinct from old.plan
    or new.subscription_status is distinct from old.subscription_status
    or new.subscription_id is distinct from old.subscription_id
    or new.payment_provider is distinct from old.payment_provider then
    raise exception 'Las columnas de plan y suscripcion solo pueden cambiar via servidor';
  end if;
  return new;
end;
$$;

drop trigger guarda_columnas_plan_perfiles on public.perfiles;
create trigger guarda_columnas_plan_perfiles
  before insert or update on public.perfiles
  for each row execute function public.bloquea_cambio_plan_perfiles();

create function public.enforce_crop_plan_limit()
returns trigger
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  owner_plan text;
begin
  if tg_op = 'UPDATE' then
    if new.user_id = old.user_id then
      return null;
    end if;
  end if;

  -- The count needs a fresh snapshot after waiting for another crop writer.
  -- PostgREST uses READ COMMITTED by default; READ UNCOMMITTED behaves the same in Postgres.
  if pg_catalog.current_setting('transaction_isolation') not in ('read committed', 'read uncommitted') then
    raise exception 'Crop creation requires READ COMMITTED isolation' using errcode = '0A000';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('gf_cultivos:' || new.user_id::text, 0));

  -- Hold the current plan through commit, so a simultaneous downgrade cannot
  -- change it between the quota decision and the crop write becoming visible.
  select p.plan into owner_plan from public.perfiles p where p.id = new.user_id for share;
  if owner_plan in ('huertero', 'cosecha', 'full', 'admin') then
    return null;
  end if;

  -- AFTER runs only for rows actually written, with the entire batch visible.
  -- Missing profiles and NULL plans have the same limit as the free tier.
  if exists (select 1 from public.gf_cultivos c where c.user_id = new.user_id offset 3) then
    raise exception 'Free plan permits at most three crops' using errcode = 'GF001';
  end if;
  return null;
end;
$$;

revoke execute on function public.enforce_crop_plan_limit() from public, anon, authenticated;

create trigger enforce_crop_plan_limit
  after insert or update of user_id on public.gf_cultivos
  for each row execute function public.enforce_crop_plan_limit();

commit;
