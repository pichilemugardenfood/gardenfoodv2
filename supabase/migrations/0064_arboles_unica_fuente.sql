-- 0064: una sola fuente para lo que el usuario tiene plantado.
--
-- Había dos tablas para lo mismo: gf_cultivos (lista de especies, de la
-- primera versión) y gf_arboles (los árboles del mapa). La app dejó de ofrecer
-- la pantalla para editar gf_cultivos, pero la agenda, la fenología y las
-- fichas la seguían leyendo: mostraban especies que ya no correspondían a lo
-- dibujado en el huerto. Desde ahora todo sale de gf_arboles.
--
-- gf_cultivos no se borra: pasa al esquema `archivo` (como en 0060), que no se
-- expone por la API. Se quita su trigger de límite del plan gratis y la
-- métrica de comunas del panel de administración pasa a contar árboles.
--
-- Aplicar DESPUÉS de desplegar el código que ya no lee gf_cultivos.

begin;

-- 1. El límite del plan gratis sobre cultivos ya no aplica: no quedan cultivos.
drop trigger if exists enforce_crop_plan_limit on public.gf_cultivos;
drop function if exists public.enforce_crop_plan_limit();

-- 2. La tabla pasa al archivo. No se borra ninguna fila.
create schema if not exists archivo;
alter table public.gf_cultivos set schema archivo;
revoke all on archivo.gf_cultivos from anon, authenticated;
comment on table archivo.gf_cultivos is
  'Lista antigua de especies por usuario. Reemplazada por gf_arboles (0064). Se conserva por si se quiere recuperar.';

-- 3. El panel de administración cuenta las comunas por árboles registrados.
create or replace function public.admin_overview_metrics()
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not coalesce(public.is_admin(), false) then
    raise exception 'No autorizado: solo administradores';
  end if;

  return json_build_object(
    'total_usuarios', (select count(*)::int from public.perfiles),
    'gratuitos', (select count(*)::int from public.perfiles where plan = 'gratuito'),
    'subs_por_estado', (
      select coalesce(json_agg(row_to_json(s)), '[]'::json)
      from (
        select status, count(*)::int as total
        from public.gf_subscriptions
        group by status
      ) s
    ),
    'subs_activas_por_plan', (
      select coalesce(json_agg(row_to_json(s)), '[]'::json)
      from (
        select plan, interval, count(*)::int as total
        from public.gf_subscriptions
        where status = 'active'
        group by plan, interval
      ) s
    ),
    'activos_30d', (
      select count(distinct user_id)::int
      from public.gf_analytics_events
      where created_at > now() - interval '30 days'
        and user_id is not null
    ),
    'eventos_24h', (
      select count(*)::int
      from public.gf_analytics_events
      where created_at > now() - interval '24 hours'
    ),
    'top_comunas', (
      select coalesce(json_agg(row_to_json(s)), '[]'::json)
      from (
        select p.comuna, count(*)::int as total
        from public.gf_arboles a
        join public.perfiles p on p.id = a.user_id
        where p.comuna is not null
        group by p.comuna
        order by count(*) desc
        limit 10
      ) s
    ),
    'ultima_sincronizacion', (select max(updated_at)::text from public.gf_subscriptions)
  );
end;
$$;

commit;
