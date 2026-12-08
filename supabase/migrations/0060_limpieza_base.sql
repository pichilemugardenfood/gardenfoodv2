-- 0060: limpieza de la base (normalización, fase 5a).
--
-- 1. pH y suelo quedan en un solo lugar: especies_bc.ph y tipo_suelo (lo que
--    muestra la ficha). dim_especies tenía otras dos versiones que no
--    coincidían (ph_ideal/suelo_preferido en las 30 especies, ph_min/ph_max
--    en 17).
-- 2. Lo que la app no usa pasa al esquema `archivo`, que no se expone por la
--    API: tablas importadas del Excel que se superponían con otras
--    (fact_plagas con fact_sanidad, fact_labores_mes y fact_manejo_estacion
--    con fact_tareas_mes...), columnas del Excel en dim_especies y columnas
--    viejas de perfiles. No se borra ningún dato: se puede recuperar.
-- 3. Se quitan los textos que repetían el nombre de una dimensión junto a su
--    llave (mes junto a mes_n, macrozona junto a macrozona_id).
-- 4. Las regiones pasan a ser una dimensión (dim_regiones) con llave foránea
--    desde comunas y zonas. dim_zonas_agro escribía dos regiones distinto que
--    dim_comunas ("Metropolitana", "Araucanía").
-- 5. gf_user_audiences tenía dos llaves foráneas sobre user_id; queda la de
--    perfiles (que ya cuelga de auth.users en cascada).

begin;

create schema if not exists archivo;
comment on schema archivo is 'Datos importados que la app no usa. No se exponen por la API; se conservan por si se quieren recuperar.';
revoke all on schema archivo from public, anon, authenticated;

-- 1 y 2. Tablas sin uso
alter table public.fact_plagas set schema archivo;
alter table public.fact_labores_mes set schema archivo;
alter table public.fact_manejo_estacion set schema archivo;
alter table public.fact_fert_organica set schema archivo;
alter table public.fact_nutrientes_anual set schema archivo;
alter table public.cat_fert_tecnico set schema archivo;
alter table public.dim_parcializacion set schema archivo;
alter table public.fact_sugerencias set schema archivo;
alter table public._respaldo_mojibake_0049 set schema archivo;

-- Columnas del Excel en dim_especies (incluye las otras dos versiones del pH)
create table archivo.dim_especies_excel as
select especie_id, alias_bd20, tiene_ficha_bd20, origen_programa_riego,
       suelo_preferido, ph_ideal, ph_min, ph_max,
       marco_plantacion, densidad_pl_ha, patron_parcializacion,
       confianza_nutricion, fuente_nutricion, nota_critica_nutricion,
       foliar_epoca, foliar_tejido
from public.dim_especies;
alter table archivo.dim_especies_excel add primary key (especie_id);
alter table public.dim_especies
  drop column alias_bd20, drop column tiene_ficha_bd20, drop column origen_programa_riego,
  drop column suelo_preferido, drop column ph_ideal, drop column ph_min, drop column ph_max,
  drop column marco_plantacion, drop column densidad_pl_ha, drop column patron_parcializacion,
  drop column confianza_nutricion, drop column fuente_nutricion, drop column nota_critica_nutricion,
  drop column foliar_epoca, drop column foliar_tejido;

-- Columnas de perfiles de antes de gf_huertos
create table archivo.perfiles_columnas_viejas as
select id, terreno_geojson, tipo_huerto from public.perfiles
where terreno_geojson is not null or tipo_huerto is not null;
alter table archivo.perfiles_columnas_viejas add primary key (id);
alter table public.perfiles drop column terreno_geojson, drop column tipo_huerto;

-- 3. Textos repetidos junto a su llave
do $$
begin
  if exists (select 1 from public.fact_tareas_mes f join public.dim_meses m using (mes_n) where f.mes is distinct from m.mes)
     or exists (select 1 from public.fact_riego_mes f join public.dim_meses m using (mes_n) where f.mes is distinct from m.mes)
     or exists (select 1 from public.fact_fenologia f join public.dim_macrozonas m using (macrozona_id) where f.macrozona is distinct from m.macrozona)
  then raise exception 'un texto no coincide con su dimensión: revisar antes de borrarlo';
  end if;
end $$;
alter table public.fact_tareas_mes drop column mes;
alter table public.fact_riego_mes drop column mes;
alter table public.fact_fenologia drop column macrozona;

-- 4. Regiones
create table public.dim_regiones (
  region text primary key,
  nombre_corto text not null unique,
  orden smallint not null unique
);
comment on table public.dim_regiones is 'Regiones de Chile, de norte a sur. region es el nombre oficial; nombre_corto el que se muestra en selectores.';
insert into public.dim_regiones (region, nombre_corto, orden) values
  ('Arica y Parinacota', 'Arica y Parinacota', 1),
  ('Tarapacá', 'Tarapacá', 2),
  ('Antofagasta', 'Antofagasta', 3),
  ('Atacama', 'Atacama', 4),
  ('Coquimbo', 'Coquimbo', 5),
  ('Valparaíso', 'Valparaíso', 6),
  ('Metropolitana de Santiago', 'Metropolitana', 7),
  ('O''Higgins', 'O''Higgins', 8),
  ('Maule', 'Maule', 9),
  ('Ñuble', 'Ñuble', 10),
  ('Biobío', 'Biobío', 11),
  ('La Araucanía', 'Araucanía', 12),
  ('Los Ríos', 'Los Ríos', 13),
  ('Los Lagos', 'Los Lagos', 14),
  ('Aysén', 'Aysén', 15),
  ('Magallanes', 'Magallanes', 16);
alter table public.dim_regiones enable row level security;
create policy dim_regiones_lectura_publica on public.dim_regiones for select to anon, authenticated using (true);
grant select on public.dim_regiones to anon, authenticated;

update public.dim_zonas_agro set region = 'Metropolitana de Santiago' where region = 'Metropolitana';
update public.dim_zonas_agro set region = 'La Araucanía' where region = 'Araucanía';
alter table public.dim_comunas add constraint dim_comunas_region_fkey
  foreign key (region) references public.dim_regiones (region) on update cascade on delete restrict;
alter table public.dim_zonas_agro add constraint dim_zonas_agro_region_fkey
  foreign key (region) references public.dim_regiones (region) on update cascade on delete restrict;

-- 5. Llave foránea duplicada
alter table public.gf_user_audiences drop constraint gf_user_audiences_user_id_fkey;

commit;
