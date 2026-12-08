-- 0057: quitar duplicados dentro de la base (normalización, fase 2).
--
-- Aplicar DESPUÉS de desplegar el código que ya no lee estas columnas ni vistas.
--
-- 1. Vistas gf_riego_*: la app lee directo dim_suelos, dim_zonas_riego, dim_edad,
--    dim_humedad, fact_riego_mes, fact_riego_etapa y dim_especies. Las vistas
--    renombraban columnas y marcaban las 210 etapas como aproximadas (el Excel
--    dice 189 exactas).
-- 2. perfiles.region y perfiles.zona_agroclimatica: se deducen de la comuna
--    (FK a dim_comunas). Había perfiles con zona «central» o «costera».
-- 3. Clima de zona en texto (dim_zonas_agro): era el mismo dato que los números
--    de fact_clima_zona; la app arma los textos desde los números.
-- 4. Clima por comuna (dim_comunas): copia del de su zona, vacía en 217 comunas.
--    zona_agro_propuesta_id: resto del llenado de la fase 1, igual a zona_agro_id.
-- 5. fact_viabilidad_zona.zona_agro (nombre de la zona) y especie_alias en
--    fact_riego_mes (vacío en 48 filas) y fact_nutrientes_anual: se obtienen
--    por join.
-- 6. Las columnas `clave` son la llave del Excel y quedan como PK, pero ahora
--    deben coincidir con sus partes (CHECK): no pueden desalinearse.

begin;

-- 1
drop view if exists public.vw_riego_suelos_consistencia;
drop view if exists public.gf_riego_suelos, public.gf_riego_zonas, public.gf_riego_edad,
  public.gf_riego_humedad, public.gf_riego_mensual, public.gf_riego_etapas, public.gf_riego_especies;

-- 2 (el media kit agrupaba por perfiles.region: ahora por la región de la comuna)
CREATE OR REPLACE FUNCTION public.admin_media_kit()
 RETURNS json
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  resultado json;
begin
  if not coalesce(public.is_admin(), false) then
    raise exception 'No autorizado: solo administradores';
  end if;

  with vigentes_comparticion as (
    select distinct on (user_id) user_id
    from public.gf_user_consents
    where user_id is not null
      and expires_at > now()
      and consent_third_party_sharing
    order by user_id, consent_timestamp desc
  )
  select json_build_object(
    'generado', now()::text,
    'k_minimo', 50,
    'por_segmento', (
      select coalesce(json_agg(row_to_json(s) order by s.total desc), '[]'::json)
      from (
        select seg as etiqueta, count(*)::int as total
        from public.gf_user_audiences a
        join public.vigentes_comparticion v on v.user_id = a.user_id,
             unnest(a.commercial_segments) as seg
        group by seg
        having count(*) >= 50
      ) s
    ),
    'por_tier', (
      select coalesce(json_agg(row_to_json(s) order by s.total desc), '[]'::json)
      from (
        select a.purchasing_power_tier as etiqueta, count(*)::int as total
        from public.gf_user_audiences a
        join public.vigentes_comparticion v on v.user_id = a.user_id
        where a.purchasing_power_tier is not null
        group by a.purchasing_power_tier
        having count(*) >= 50
      ) s
    ),
    'por_especie', (
      select coalesce(json_agg(row_to_json(s) order by s.total desc), '[]'::json)
      from (
        select a.primary_interest_crop as etiqueta, count(*)::int as total
        from public.gf_user_audiences a
        join public.vigentes_comparticion v on v.user_id = a.user_id
        where a.primary_interest_crop is not null
        group by a.primary_interest_crop
        having count(*) >= 50
      ) s
    ),
    'por_region', (
      select coalesce(json_agg(row_to_json(s) order by s.total desc), '[]'::json)
      from (
        select c.region as etiqueta, count(*)::int as total
        from public.gf_user_audiences a
        join public.perfiles p on p.id = a.user_id
        left join public.dim_comunas c on c.comuna = p.comuna
        join public.vigentes_comparticion v on v.user_id = a.user_id
        group by c.region
        having count(*) >= 50
      ) s
    ),
    'bajo_umbral', (
      select (
        (select count(*) from (
          select seg from public.gf_user_audiences a
          join public.vigentes_comparticion v on v.user_id = a.user_id,
               unnest(a.commercial_segments) as seg
          group by seg having count(*) < 50
        ) x) +
        (select count(*) from (
          select a.purchasing_power_tier from public.gf_user_audiences a
          join public.vigentes_comparticion v on v.user_id = a.user_id
          where a.purchasing_power_tier is not null
          group by a.purchasing_power_tier having count(*) < 50
        ) x) +
        (select count(*) from (
          select a.primary_interest_crop from public.gf_user_audiences a
          join public.vigentes_comparticion v on v.user_id = a.user_id
          where a.primary_interest_crop is not null
          group by a.primary_interest_crop having count(*) < 50
        ) x) +
        (select count(*) from (
          select c.region from public.gf_user_audiences a
          join public.perfiles p on p.id = a.user_id
        left join public.dim_comunas c on c.comuna = p.comuna
          join public.vigentes_comparticion v on v.user_id = a.user_id
          group by c.region having count(*) < 50
        ) x)
      )::int
    )
  )
  into resultado;

  return resultado;
end;
$function$;

alter table public.perfiles drop column region, drop column zona_agroclimatica;

-- 3
alter table public.dim_zonas_agro
  drop column t_max_enero, drop column t_min_julio, drop column t_min_absoluta,
  drop column precipitacion_anual_mm, drop column horas_frio,
  drop column heladas_dias_ano, drop column riesgo_sequia;

-- 4
alter table public.dim_comunas
  drop column tipo_clima, drop column heladas, drop column riesgo_sequia,
  drop column restricciones_huerto, drop column zona_agro_propuesta_id;

-- 5
alter table public.fact_viabilidad_zona drop column zona_agro;
alter table public.fact_riego_mes drop column especie_alias;
alter table public.fact_nutrientes_anual drop column especie_alias;

-- 6
alter table public.fact_viabilidad_zona add constraint fact_viabilidad_zona_clave_coherente
  check (clave = especie_id || '|' || zona_agro_id);
alter table public.fact_riego_mes add constraint fact_riego_mes_clave_coherente
  check (clave = especie_id || '|' || mes_n);
alter table public.fact_riego_etapa add constraint fact_riego_etapa_clave_coherente
  check (clave = especie_id || '|' || codigo_etapa);
alter table public.fact_fenologia add constraint fact_fenologia_clave_coherente
  check (clave = especie_id || '|' || macrozona_id);
alter table public.fact_labores_mes add constraint fact_labores_mes_clave_coherente
  check (clave = especie_id || '|' || mes_n);
alter table public.fact_tareas_mes add constraint fact_tareas_mes_clave_coherente
  check (clave = especie_id || '|' || mes_n);
alter table public.fact_fert_programa add constraint fact_fert_programa_clave_coherente
  check (clave = especie_id || '|' || macrozona_id || '|' || sistema || '|' || periodo_n);

commit;
