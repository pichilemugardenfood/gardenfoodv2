-- 0075: Gratis y Básico eligen solo entre especies «Fácil».
--
-- Las moderadas y avanzadas (cerezo, damasco, manzano, palto…) quedan para
-- Intermedio y Full. Se suma al cupo de especies de 0074: Gratis elige 3 y
-- Básico 15, ahora solo de las fáciles.
--
-- Nadie pierde nada: una especie que ya está en gf_especies_elegidas sigue
-- abierta y se pueden plantar más árboles de ella, aunque no sea fácil.

begin;

-- 1. Planes -------------------------------------------------------------------------
alter table public.gf_planes
  add column especies text not null default 'todas' check (especies in ('faciles', 'todas'));
comment on column public.gf_planes.especies is
  'faciles: solo se eligen especies de dificultad Fácil. todas: cualquier especie apta en la zona.';
update public.gf_planes set especies = 'faciles' where clave in ('gratuito', 'basico');

update public.gf_planes
   set para_quien = 'Para un huerto variado de frutales fáciles'
 where clave = 'basico';
update public.gf_planes
   set incluye = array['Todo lo de Básico', 'Especies moderadas y avanzadas: cerezo, damasco, manzano, palto…']
                 || array_remove(incluye, 'Todo lo de Básico')
 where clave = 'intermedio';

-- 2. Qué puede hacer cada persona ---------------------------------------------------------
drop function public.gf_mi_acceso();
drop function public.gf_acceso_de(uuid);

create function public.gf_acceso_de(p_user uuid)
returns table (
  plan text,
  limite_especies integer,
  limite_huertos integer,
  especies text,
  dias_calendario integer,
  logros_libres integer,
  analitica boolean,
  anuncios boolean,
  yema_completo boolean,
  clima boolean,
  campana_id uuid
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    pl.clave,
    case when pl.clave = 'gratuito' and c.campana_id is not null
         then greatest(pl.limite_especies, c.especies_gratis) else pl.limite_especies end,
    pl.limite_huertos,
    pl.especies,
    pl.dias_calendario,
    pl.logros_libres,
    pl.analitica,
    pl.anuncios,
    pl.yema_completo or (pl.clave = 'gratuito' and coalesce(c.yema_completo, false)),
    pl.clima,
    case when pl.clave = 'gratuito' then c.campana_id end
  from public.gf_planes pl
  left join public.v_campana_vigente c on true
  where pl.clave = coalesce((select p.plan from public.perfiles p where p.id = p_user), 'gratuito');
$$;
comment on function public.gf_acceso_de(uuid) is
  'Lo que permite el plan de una persona hoy, con la campaña vigente aplicada si está en el plan Gratis. Única definición: la usan los triggers de cupo y la app.';
revoke execute on function public.gf_acceso_de(uuid) from public, anon, authenticated;

create function public.gf_mi_acceso()
returns table (
  plan text, limite_especies integer, limite_huertos integer, especies text, dias_calendario integer, logros_libres integer,
  analitica boolean, anuncios boolean, yema_completo boolean, clima boolean, campana_id uuid
)
language sql
stable
security definer
set search_path = ''
as $$
  select * from public.gf_acceso_de((select auth.uid()));
$$;
comment on function public.gf_mi_acceso() is 'gf_acceso_de para quien tiene la sesión.';
revoke execute on function public.gf_mi_acceso() from public, anon;
grant execute on function public.gf_mi_acceso() to authenticated;

-- 3. Elegir una especie nueva: fácil si el plan lo pide, y dentro del cupo -------------------
create or replace function public.elegir_especie_del_arbol()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  acceso record;
  elegidas integer;
begin
  if tg_op = 'UPDATE' and new.especie is not distinct from old.especie and new.user_id = old.user_id then
    return null;
  end if;
  if exists (select 1 from public.gf_especies_elegidas e where e.user_id = new.user_id and e.especie = new.especie) then
    return null;
  end if;

  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'La validación de cupo requiere READ COMMITTED' using errcode = '0A000';
  end if;
  -- La misma llave que usan los cupos de huerto y reemplazar_arboles_del_plano.
  perform pg_advisory_xact_lock(hashtextextended('gf_capacidad_huerto:' || new.user_id::text, 0));
  perform 1 from public.perfiles p where p.id = new.user_id for share;

  select a.limite_especies, a.especies into acceso from public.gf_acceso_de(new.user_id) a;

  if acceso.especies = 'faciles'
     and exists (select 1 from public.dim_especies d where d.alias_riego = new.especie and d.dificultad <> 'Fácil') then
    raise exception 'Especie fuera del plan' using errcode = 'GF005';
  end if;

  if acceso.limite_especies is not null then
    select count(*) into elegidas from public.gf_especies_elegidas e where e.user_id = new.user_id;
    if elegidas >= acceso.limite_especies then
      raise exception 'Cupo de especies del plan alcanzado' using errcode = 'GF002';
    end if;
  end if;

  insert into public.gf_especies_elegidas (user_id, especie)
  values (new.user_id, new.especie)
  on conflict do nothing;
  return null;
end;
$$;
revoke execute on function public.elegir_especie_del_arbol() from public, anon, authenticated;

commit;
