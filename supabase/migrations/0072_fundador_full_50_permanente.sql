-- 0072: la lista fundador pasa a ser solo del plan Full, con cupo para las
-- primeras 50 personas y un descuento permanente (no por meses).
--
-- - gf_campanas.cupos_fundador: cuántas personas pueden ser fundadoras en total.
--   El cupo se cuenta sobre toda la lista, no por campaña: «los primeros 50».
--   Quien sale de la lista libera su cupo.
-- - descuento_meses null = descuento para siempre. Queda null en la campaña y en
--   la lista; la columna se conserva por si una campaña futura vuelve a tener plazo.
-- - gf_cupos_fundador(): cuántos cupos quedan, para el contador público de Planes.
--   Es security definer porque RLS solo deja ver la fila propia de la lista.

begin;

-- 1. Campaña: cupo y descuento sin plazo ----------------------------------------------
alter table public.gf_campanas
  add column cupos_fundador smallint not null default 50 check (cupos_fundador between 1 and 10000),
  alter column descuento_meses drop not null;
comment on column public.gf_campanas.cupos_fundador is
  'Personas que pueden estar en la lista fundador, en total. Al llenarse, la lista no admite a nadie más.';
comment on column public.gf_campanas.descuento_meses is
  'Durante cuántos meses de suscripción se respeta el descuento; null = para siempre.';
update public.gf_campanas set descuento_meses = null;

-- La vista se creó con c.*, que queda fijo al crearla: se rehace para que incluya cupos_fundador.
create or replace view public.v_campana_vigente with (security_invoker = true) as
select c.*
from public.gf_campanas c
where c.activa
  and c.desde <= (now() at time zone 'America/Santiago')::date
  and (c.hasta is null or c.hasta >= (now() at time zone 'America/Santiago')::date);

-- 2. Lista: solo Full y descuento permanente ------------------------------------------
-- Quienes ya estaban anotados pasan a Full con el descuento para siempre: son
-- parte de los primeros y se les cumple lo nuevo, que es mejor que lo anterior.
alter table public.gf_lista_fundador alter column descuento_meses drop not null;
update public.gf_lista_fundador set plan_interes = 'full', descuento_meses = null;
alter table public.gf_lista_fundador
  add constraint gf_lista_fundador_solo_full check (plan_interes = 'full');
comment on column public.gf_lista_fundador.descuento_meses is 'Meses que dura el descuento; null = para siempre.';

create or replace function public.gf_lista_fundador_completar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  c record;
  ocupados integer;
begin
  select * into c from public.v_campana_vigente limit 1;
  if not found then
    raise exception 'No hay una campaña vigente' using errcode = 'GF003';
  end if;
  -- Dos personas anotándose a la vez no pueden pasarse del cupo.
  perform pg_advisory_xact_lock(hashtext('gf_lista_fundador_cupo'));
  select count(*) into ocupados from public.gf_lista_fundador;
  if ocupados >= c.cupos_fundador then
    raise exception 'No quedan cupos fundador' using errcode = 'GF004';
  end if;
  new.plan_interes := 'full';
  new.campana_id := c.campana_id;
  new.descuento_pct := c.descuento_pct;
  new.descuento_meses := c.descuento_meses;
  new.created_at := now();
  return new;
end;
$$;
revoke execute on function public.gf_lista_fundador_completar() from public, anon, authenticated;

-- 3. Contador público ----------------------------------------------------------------
create or replace function public.gf_cupos_fundador()
returns table (total integer, ocupados integer, quedan integer)
language sql
stable
security definer
set search_path = ''
as $$
  select c.cupos_fundador::integer,
         l.n,
         greatest(c.cupos_fundador - l.n, 0)
  from public.v_campana_vigente c
  cross join (select count(*)::integer as n from public.gf_lista_fundador) l
  limit 1;
$$;
comment on function public.gf_cupos_fundador() is
  'Cupos fundador de la campaña vigente: total, ocupados y los que quedan. Sin filas si no hay campaña.';
revoke execute on function public.gf_cupos_fundador() from public;
grant execute on function public.gf_cupos_fundador() to anon, authenticated;

-- 4. Suscripciones: el descuento puede no tener término -------------------------------
alter table public.gf_subscriptions drop constraint gf_subscriptions_descuento_completo;
alter table public.gf_subscriptions
  add constraint gf_subscriptions_descuento_completo
    check ((descuento_pct is not null or descuento_hasta is null) and (descuento_pct is null or precio_lista_clp is not null));
comment on column public.gf_subscriptions.descuento_hasta is
  'Último día del descuento; null con descuento_pct = descuento para siempre (fundador).';

commit;
