-- 0049: repara texto UTF-8 guardado con doble codificación (mojibake).
--
-- Síntoma en la app: "ChillÃƒÂ¡n-Ãƒâ€˜uble" en vez de "Chillán-Ñuble" (zona
-- del clima y recomendadas) y "NÃƒÂ­spero JaponÃƒÂ©s" en la especie de árboles
-- del usuario. El texto se leyó como Windows-1252 y se volvió a escribir como
-- UTF-8, una o dos veces. La app ya lo repara al leer (lib/texto/mojibake.ts);
-- esto corrige el origen.
--
-- Recorre todas las columnas de texto de las tablas (no vistas) del schema
-- public y solo toca las celdas que muestran la firma del daño. Cada celda se
-- revierte hasta 3 vueltas; si una vuelta falla (el texto no venía de
-- cp1252), la celda queda como estaba.
--
-- ANTES DE APLICAR, revisar qué cambia:
--   ejecutar el bloque "Vista previa" del final (solo lee).
--
-- Aplicar con: node scripts/aplicar_migraciones.mjs supabase/migrations/0049_repara_texto_doble_codificado.sql

create or replace function public.gf_reparar_mojibake(t text)
returns text
language plpgsql
immutable
as $$
declare
  actual text := t;
  siguiente text;
  i int := 0;
begin
  if t is null or t !~ '[ÃÂ][\u0080-¿ŒœŠšŸŽžƒˆ˜–—‘’‚“”„†‡•…‰‹›€™]' then
    return t;
  end if;
  while i < 3 and actual ~ '[ÃÂ][\u0080-¿ŒœŠšŸŽžƒˆ˜–—‘’‚“”„†‡•…‰‹›€™]' loop
    begin
      siguiente := convert_from(convert_to(actual, 'WIN1252'), 'UTF8');
    exception when others then
      exit;
    end;
    exit when siguiente = actual;
    actual := siguiente;
    i := i + 1;
  end loop;
  return actual;
end;
$$;

revoke execute on function public.gf_reparar_mojibake(text) from public, anon, authenticated;

do $$
declare
  col record;
  n bigint;
begin
  for col in
    select c.table_name, c.column_name
    from information_schema.columns c
    join information_schema.tables t
      on t.table_schema = c.table_schema and t.table_name = c.table_name
    where c.table_schema = 'public'
      and t.table_type = 'BASE TABLE'
      and c.data_type in ('text', 'character varying')
  loop
    execute format(
      'update public.%I set %I = public.gf_reparar_mojibake(%I)
         where %I ~ %L and public.gf_reparar_mojibake(%I) is distinct from %I',
      col.table_name, col.column_name, col.column_name,
      col.column_name, '[ÃÂ][\u0080-¿ŒœŠšŸŽžƒˆ˜–—‘’‚“”„†‡•…‰‹›€™]', col.column_name, col.column_name
    );
    get diagnostics n = row_count;
    if n > 0 then
      raise notice '%.%: % filas reparadas', col.table_name, col.column_name, n;
    end if;
  end loop;
end;
$$;

-- Vista previa (ejecutar a mano ANTES de la migración, en una sesión aparte):
--
-- do $$
-- declare col record; r record;
-- begin
--   for col in select c.table_name, c.column_name from information_schema.columns c
--     join information_schema.tables t on t.table_schema=c.table_schema and t.table_name=c.table_name
--     where c.table_schema='public' and t.table_type='BASE TABLE' and c.data_type in ('text','character varying')
--   loop
--     for r in execute format('select %I as v from public.%I where %I ~ %L limit 5',
--       col.column_name, col.table_name, col.column_name, '[ÃÂ][\u0080-¿ŒœŠšŸŽžƒˆ˜–—‘’‚“”„†‡•…‰‹›€™]') loop
--       raise notice '%.%: %', col.table_name, col.column_name, r.v;
--     end loop;
--   end loop;
-- end $$;
