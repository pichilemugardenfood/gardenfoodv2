-- 0074: el cupo de los planes es de ESPECIES, no de árboles.
--
-- Hasta ahora el plan Gratis admitía 1 árbol (3 con la campaña) y Básico 15
-- árboles, solo de especies «Fácil». Era una confusión: lo que se limita es
-- cuántas especies distintas puede tener cada persona. Árboles, los que quepan.
--
--   Gratis       3 especies a elección
--   Básico      15 especies a elección
--   Intermedio  todas
--   Full        todas
--
-- - Las especies se eligen al plantar el primer árbol de cada una y quedan
--   fijas en gf_especies_elegidas: borrar los árboles no libera el cupo. Solo
--   subir de plan da más.
-- - Ya no hay restricción por dificultad: cualquier especie apta en la zona
--   (recomendada o con riesgo) entra. La zona la sigue validando la app.
-- - El plan Gratis ya no ve el Clima del huerto (gf_planes.clima).
-- - La campaña deja de subir árboles y pasa a subir especies del plan Gratis.
--
-- Nadie pierde nada: quien ya tiene más especies que su cupo las conserva y
-- solo no puede sumar otras.

begin;

-- 1. Especies elegidas ----------------------------------------------------------------
create table public.gf_especies_elegidas (
  user_id uuid not null references auth.users (id) on delete cascade,
  especie text not null references public.dim_especies (alias_riego) on update cascade on delete restrict,
  created_at timestamptz not null default now(),
  primary key (user_id, especie)
);
create index gf_especies_elegidas_especie_idx on public.gf_especies_elegidas (especie);
comment on table public.gf_especies_elegidas is
  'Especies que cada persona eligió para su huerto, una fila por especie. Se agregan solas al plantar el primer árbol de una especie y no se borran al quitar árboles: el cupo de especies del plan se cuenta aquí.';

alter table public.gf_especies_elegidas enable row level security;
create policy gf_especies_elegidas_lectura on public.gf_especies_elegidas
  for select to authenticated using ((select auth.uid()) = user_id);
-- Solo lectura: las filas las escribe el trigger de gf_arboles.
grant select on public.gf_especies_elegidas to authenticated;

insert into public.gf_especies_elegidas (user_id, especie, created_at)
select user_id, especie, min(created_at)
from public.gf_arboles
group by user_id, especie;

-- 2. Planes: cupo de especies y clima ---------------------------------------------------
alter table public.gf_planes rename column limite_arboles to limite_especies;
alter table public.gf_planes drop column especies;
alter table public.gf_planes add column clima boolean not null default true;
comment on column public.gf_planes.limite_especies is 'Cuántas especies distintas puede elegir; null = todas. Árboles sin límite.';
comment on column public.gf_planes.clima is 'Ve Agenda › Clima del huerto.';

update public.gf_planes set limite_especies = 3, clima = false where clave = 'gratuito';
update public.gf_planes set limite_especies = 15 where clave = 'basico';
update public.gf_planes set limite_especies = null where clave in ('intermedio', 'full', 'admin');

update public.gf_planes
   set para_quien = 'Para partir con tus primeras especies',
       incluye = array['Tareas de esta semana con litros de riego', 'Calendario de 14 días', 'Fichas completas de tus especies', 'Registro de cosechas', 'Yema: semana 1 de Raíz']
 where clave = 'gratuito';
update public.gf_planes
   set para_quien = 'Para un huerto variado',
       incluye = array['Clima del huerto: pronóstico, riego y avisos', 'Calendario de toda la temporada', 'Registro de cosechas', 'Todos los logros']
 where clave = 'basico';
update public.gf_planes
   set incluye = array_remove(incluye, 'Las 30 especies: fáciles, moderadas y avanzadas (cerezo, manzano, palto…)')
 where clave = 'intermedio';

-- 3. Campaña: sube especies, no árboles ---------------------------------------------------
-- La vista se creó con c.*: hay que soltarla para tocar columnas y rehacerla.
drop view public.v_campana_vigente;
alter table public.gf_campanas rename column arboles_gratis to especies_gratis;
alter table public.gf_campanas drop column especies_todas;
comment on column public.gf_campanas.especies_gratis is 'Especies del plan Gratis mientras dura.';
comment on column public.gf_campanas.aviso is
  'Texto del aviso de campaña en Planes. Null = texto estándar. Admite {especies}, {descuento}, {cupos} y {hasta}.';
update public.gf_campanas set especies_gratis = greatest(especies_gratis, 3);
update public.gf_campanas set aviso = replace(aviso, '{arboles}', '{especies}') where aviso like '%{arboles}%';

create view public.v_campana_vigente with (security_invoker = true) as
select c.*
from public.gf_campanas c
where c.activa
  and c.desde <= (now() at time zone 'America/Santiago')::date
  and (c.hasta is null or c.hasta >= (now() at time zone 'America/Santiago')::date);
comment on view public.v_campana_vigente is 'La campaña que rige hoy (hora de Chile), si hay alguna. A lo más una fila.';
grant select on public.v_campana_vigente to anon, authenticated;

-- 4. Qué puede hacer cada persona -----------------------------------------------------------
drop function public.gf_mi_acceso();
drop function public.gf_acceso_de(uuid);

create function public.gf_acceso_de(p_user uuid)
returns table (
  plan text,
  limite_especies integer,
  limite_huertos integer,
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
  plan text, limite_especies integer, limite_huertos integer, dias_calendario integer, logros_libres integer,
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

-- 5. Cupos ------------------------------------------------------------------------------------
-- Huertos: igual que antes. Árboles: ya no tienen tope.
drop trigger gf_arboles_verificar_capacidad on public.gf_arboles;
drop trigger gf_arboles_verificar_especie on public.gf_arboles;
drop function public.verificar_especie_del_plan();

create or replace function public.verificar_capacidad_huerto()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  limite integer;
begin
  if tg_op = 'UPDATE' and new.user_id = old.user_id then
    return null;
  end if;

  -- El conteo posterior al bloqueo requiere una instantánea nueva.
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'La validación de cupo requiere READ COMMITTED' using errcode = '0A000';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('gf_capacidad_huerto:' || new.user_id::text, 0));

  -- Sostiene el plan hasta el commit, para que no cambie entre la decisión y la escritura.
  perform 1 from public.perfiles p where p.id = new.user_id for share;
  select a.limite_huertos into limite from public.gf_acceso_de(new.user_id) a;
  if limite is null then return null; end if;
  perform 1 from public.gf_huertos where user_id = new.user_id offset limite limit 1;
  if found then
    raise exception 'Cupo del plan alcanzado' using errcode = 'GF001';
  end if;
  return null;
end;
$$;
revoke execute on function public.verificar_capacidad_huerto() from public, anon, authenticated;

-- Una especie nueva para la persona ocupa un cupo; una que ya eligió, no.
create function public.elegir_especie_del_arbol()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  limite integer;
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

  select a.limite_especies into limite from public.gf_acceso_de(new.user_id) a;
  if limite is not null then
    select count(*) into elegidas from public.gf_especies_elegidas e where e.user_id = new.user_id;
    if elegidas >= limite then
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
create trigger gf_arboles_elegir_especie
  after insert or update of especie, user_id on public.gf_arboles
  for each row execute function public.elegir_especie_del_arbol();

-- 6. Lista fundador: de dónde se anotó ----------------------------------------------------------
alter table public.gf_lista_fundador drop constraint gf_lista_fundador_origen_check;
update public.gf_lista_fundador set origen = 'limite_especies' where origen = 'limite_arboles';
alter table public.gf_lista_fundador add constraint gf_lista_fundador_origen_check
  check (origen in ('planes', 'inicio', 'huerto', 'limite_especies', 'clima', 'analitica', 'logros', 'yema', 'agenda', 'perfil'));

commit;
