-- 0078: dos reglas que solo cumplía el servidor web pasan a la base.
--
-- La app móvil escribe directo en Supabase con la sesión de la persona. Los
-- cupos de huertos y especies ya los hacen cumplir los triggers (GF001, GF002,
-- GF005), pero estas dos vivían solo en las acciones de la web:
--
--   GF006  agendar más allá de los días que permite el plan
--   GF007  plantar una especie que no se da en esa comuna
--
-- No tocan lo que ya existe: una tarea o un árbol guardado antes se puede
-- seguir editando mientras no cambie de día, de especie o de huerto.

begin;

-- 1. Agenda ---------------------------------------------------------------------------------
create function public.verificar_agenda_del_plan()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  dias integer;
begin
  if tg_op = 'UPDATE' and new.fecha is not distinct from old.fecha and new.user_id = old.user_id then
    return new;
  end if;
  select a.dias_calendario into dias from public.gf_acceso_de(new.user_id) a;
  -- Hoy cuenta como el primer día, igual que `ultimoDiaDeAgenda` en la web.
  if dias is not null and new.fecha > (now() at time zone 'America/Santiago')::date + (dias - 1) then
    raise exception 'El plan no permite agendar tan adelante' using errcode = 'GF006';
  end if;
  return new;
end;
$$;
comment on function public.verificar_agenda_del_plan() is
  'Impide agendar tareas después del último día que permite el plan (gf_planes.dias_calendario). Error GF006.';
revoke execute on function public.verificar_agenda_del_plan() from public, anon, authenticated;

create trigger gf_tareas_verificar_agenda
  before insert or update of fecha, user_id on public.gf_tareas
  for each row execute function public.verificar_agenda_del_plan();

-- 2. Zona -----------------------------------------------------------------------------------
-- Comuna donde está un huerto: la que fijó la persona o, si no fijó ninguna, la
-- del centro de comuna más cercano al centro del terreno. Es la misma cuenta de
-- `comunaDeHuerto` y `terrenoCentro` en la web.
create function public.gf_comuna_de_huerto(p_user uuid, p_huerto uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  fijada text;
  geo jsonb;
  lat0 double precision;
  lng0 double precision;
  c_lat double precision;
  c_lng double precision;
begin
  select nullif(btrim(h.comuna), ''), h.terreno_geojson into fijada, geo
  from public.gf_huertos h where h.id = p_huerto and h.user_id = p_user;
  if fijada is not null then
    return fijada;
  end if;

  lng0 := (geo #>> '{geometry,coordinates,0,0,0}')::double precision;
  lat0 := (geo #>> '{geometry,coordinates,0,0,1}')::double precision;
  if lat0 is null or lng0 is null then
    return null;
  end if;

  -- Centro del polígono, medido desde su primer vértice para no perder precisión.
  with vertices as (
    select (v.value ->> 0)::double precision - lng0 as x, (v.value ->> 1)::double precision - lat0 as y, v.ordinality as i
    from jsonb_array_elements(geo #> '{geometry,coordinates,0}') with ordinality v
  ), lados as (
    select x, y, lead(x) over (order by i) as x2, lead(y) over (order by i) as y2 from vertices
  ), sumas as (
    select sum(x * y2 - x2 * y) as doble,
           sum((x + x2) * (x * y2 - x2 * y)) as sx,
           sum((y + y2) * (x * y2 - x2 * y)) as sy
    from lados where x2 is not null
  )
  select case when coalesce(s.doble, 0) = 0 then lng0 else lng0 + s.sx / (3 * s.doble) end,
         case when coalesce(s.doble, 0) = 0 then lat0 else lat0 + s.sy / (3 * s.doble) end
    into c_lng, c_lat
  from sumas s;

  return (
    select c.comuna from public.dim_comunas c
    where c.lat is not null and c.lng is not null
    order by power(c.lat - c_lat, 2) + power((c.lng - c_lng) * cos(radians(c_lat)), 2)
    limit 1
  );
end;
$$;
revoke execute on function public.gf_comuna_de_huerto(uuid, uuid) from public, anon, authenticated;

create function public.verificar_zona_del_arbol()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  donde text;
  veredicto text;
begin
  if tg_op = 'UPDATE' and new.especie is not distinct from old.especie
     and new.huerto_id is not distinct from old.huerto_id and new.user_id = old.user_id then
    return new;
  end if;

  if new.huerto_id is not null then
    donde := public.gf_comuna_de_huerto(new.user_id, new.huerto_id);
  end if;
  if donde is null then
    select nullif(btrim(p.comuna), '') into donde from public.perfiles p where p.id = new.user_id;
  end if;
  -- Sin comuna no se bloquea: sería inventar una zona.
  if donde is null then
    return new;
  end if;

  -- Manda el veredicto de la comuna; la matriz por zona es para las que no lo tienen.
  select coalesce(
    (select a.aptitud from public.fact_aptitud_comuna a where a.comuna_id = c.comuna_id and a.especie_id = e.especie_id),
    (select v.viabilidad from public.fact_viabilidad_zona v where v.zona_agro_id = c.zona_agro_id and v.especie_id = e.especie_id)
  ) into veredicto
  from public.dim_comunas c, public.dim_especies e
  where c.comuna = donde and e.alias_riego = new.especie;

  if veredicto = 'NO' then
    raise exception 'Esa especie no se da en %', donde using errcode = 'GF007';
  end if;
  return new;
end;
$$;
comment on function public.verificar_zona_del_arbol() is
  'Impide plantar una especie que no se da en la comuna del huerto (o del perfil, si no hay huerto). Error GF007.';
revoke execute on function public.verificar_zona_del_arbol() from public, anon, authenticated;

create trigger gf_arboles_verificar_zona
  before insert or update of especie, huerto_id, user_id on public.gf_arboles
  for each row execute function public.verificar_zona_del_arbol();

commit;
