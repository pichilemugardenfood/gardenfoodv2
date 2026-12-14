-- 0067: bitácora de actividades.
--
-- La agenda sugiere tareas cada mes según los árboles de la persona. Hasta
-- ahora solo quedaba registro de las que agendaba (gf_tareas). Para saber qué
-- pasó con cada recomendación faltaba un dato: cuáles vio y dejó pasar.
--
--   gf_sugerencias_vistas   las sugerencias que la agenda le mostró, por mes
--   v_bitacora_actividades  cada actividad del mes con lo que pasó:
--       hecha        la agendó y la hizo
--       no_hecha     la agendó, ya pasó el día y no la marcó como hecha
--       por_hacer    la agendó para hoy o más adelante
--       no_agendada  la vio en la agenda y no la agendó ese mes
--
-- La vista es la única definición de esos estados: la usan la Bitácora de la
-- persona y el panel de administrador.

begin;

create table public.gf_sugerencias_vistas (
  user_id uuid not null references auth.users (id) on delete cascade,
  mes date not null check (extract(day from mes) = 1),
  origen_id text not null,
  especie text not null references public.dim_especies (alias_riego) on update cascade on delete cascade,
  tipo text not null check (tipo in ('riego', 'nutricion', 'sanidad')),
  huerto_id uuid references public.gf_huertos (id) on delete set null,
  texto text not null,
  vista_at timestamptz not null default now(),
  primary key (user_id, mes, origen_id)
);
create index gf_sugerencias_vistas_especie_idx on public.gf_sugerencias_vistas (especie);
create index gf_sugerencias_vistas_huerto_idx on public.gf_sugerencias_vistas (huerto_id);
comment on table public.gf_sugerencias_vistas is
  'Tareas sugeridas que la agenda le mostró a cada persona, una fila por sugerencia y mes. Con gf_tareas permite saber cuáles agendó y cuáles dejó pasar.';
comment on column public.gf_sugerencias_vistas.mes is 'Primer día del mes al que corresponde la sugerencia.';
comment on column public.gf_sugerencias_vistas.origen_id is 'Identificador de la sugerencia; el mismo que guarda gf_tareas.origen_id al agendarla.';
comment on column public.gf_sugerencias_vistas.texto is 'Lo que decía la sugerencia la primera vez que se mostró ese mes.';
comment on column public.gf_sugerencias_vistas.vista_at is 'Primera vez que la persona la vio ese mes.';

alter table public.gf_sugerencias_vistas enable row level security;
create policy gf_sugerencias_vistas_propias on public.gf_sugerencias_vistas
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, delete on public.gf_sugerencias_vistas to authenticated;

-- Para cruzar rápido una sugerencia con las tareas que salieron de ella.
create index if not exists gf_tareas_user_origen_idx on public.gf_tareas (user_id, origen_id) where origen_id is not null;

create view public.v_bitacora_actividades with (security_invoker = true) as
select
  t.user_id,
  date_trunc('month', t.fecha)::date as mes,
  t.fecha,
  t.origen_id,
  t.especie,
  t.tipo,
  t.texto,
  (t.origen_id is not null) as sugerida,
  case
    when t.estado = 'completada' then 'hecha'
    when t.fecha < (now() at time zone 'America/Santiago')::date then 'no_hecha'
    else 'por_hacer'
  end as resultado,
  t.updated_at as actualizada_at
from public.gf_tareas t
union all
select
  v.user_id,
  v.mes,
  null::date as fecha,
  v.origen_id,
  v.especie,
  v.tipo,
  v.texto,
  true as sugerida,
  'no_agendada' as resultado,
  v.vista_at as actualizada_at
from public.gf_sugerencias_vistas v
where not exists (
  select 1 from public.gf_tareas t
  where t.user_id = v.user_id
    and t.origen_id = v.origen_id
    and date_trunc('month', t.fecha)::date = v.mes
);
comment on view public.v_bitacora_actividades is
  'Bitácora: cada tarea agendada (hecha, no_hecha o por_hacer) y cada sugerencia vista que no se agendó ese mes (no_agendada). La fecha de hoy es la de Chile.';
grant select on public.v_bitacora_actividades to authenticated;

commit;
