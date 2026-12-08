-- 0049: repara texto UTF-8 guardado con doble codificación (mojibake).
--
-- Diagnóstico (2026-12-07, supabase db query --read-only): 10.679 celdas en
-- 195 columnas de 37 tablas. Es casi todo el Excel maestro importado (fact_*,
-- dim_*, especies_bc, cat_*) más algunas filas de usuario que heredaron
-- nombres dañados al elegirlos en la app (gf_arboles, gf_tareas, perfiles,
-- gf_analytics_events). Ej.: "ValparaÃƒÂ­so" → "Valparaíso".
--
-- Los .sql del repo están bien codificados: el texto se dañó al aplicarlos
-- (se leyó dos veces como Windows-1252 y se volvió a escribir como UTF-8).
-- Los bytes sin equivalente en cp1252 (0x81, 0x8D, 0x8F, 0x90, 0x9D) quedaron
-- como U+0081.., por eso la reparación arma los bytes a mano y no usa
-- convert_to(..., 'WIN1252'), que falla con esos caracteres ("Í", "Ý"...).
--
-- Reversible: cada valor cambiado queda en public._respaldo_mojibake_0049
-- (tabla, columna, antes, despues). Para deshacer una columna:
--   update public.TABLA t set COL = r.antes from public._respaldo_mojibake_0049 r
--   where r.tabla = 'TABLA' and r.columna = 'COL' and t.COL = r.despues;
--
-- Aplicar (lo confirma una persona):
--   supabase db query --remote=rkioxbltqervxwdvuvda -f supabase/migrations/0049_repara_texto_doble_codificado.sql

begin;

create or replace function public.gf_reparar_mojibake(t text)
returns text
language plpgsql
immutable
as $$
declare
  actual text := t;
  b bytea;
  ch text;
  cp int;
  m int;
  vuelta int := 0;
  siguiente text;
begin
  if t is null or t !~ '[ÃÂâ][\u0080-¿ŒœŠšŸŽžƒˆ˜–—‘’‚“”„†‡•…‰‹›€™]' then
    return t;
  end if;
  while vuelta < 3 and actual ~ '[ÃÂâ][\u0080-¿ŒœŠšŸŽžƒˆ˜–—‘’‚“”„†‡•…‰‹›€™]' loop
    b := ''::bytea;
    foreach ch in array regexp_split_to_array(actual, '') loop
      cp := ascii(ch);
      if cp < 256 then
        m := cp;
      else
        m := case cp
          when 8364 then 128 when 8218 then 130 when 402 then 131 when 8222 then 132
          when 8230 then 133 when 8224 then 134 when 8225 then 135 when 710 then 136
          when 8240 then 137 when 352 then 138 when 8249 then 139 when 338 then 140
          when 381 then 142 when 8216 then 145 when 8217 then 146 when 8220 then 147
          when 8221 then 148 when 8226 then 149 when 8211 then 150 when 8212 then 151
          when 732 then 152 when 8482 then 153 when 353 then 154 when 8250 then 155
          when 339 then 156 when 382 then 158 when 376 then 159
          else null end;
      end if;
      if m is null then
        return actual;  -- carácter fuera de cp1252: no es mojibake, se deja
      end if;
      b := b || set_byte('\x00'::bytea, 0, m);
    end loop;
    begin
      siguiente := convert_from(b, 'UTF8');
    exception when others then
      return actual;
    end;
    exit when siguiente = actual;
    actual := siguiente;
    vuelta := vuelta + 1;
  end loop;
  return actual;
end;
$$;

revoke execute on function public.gf_reparar_mojibake(text) from public, anon, authenticated;

create table if not exists public._respaldo_mojibake_0049 (
  tabla text not null,
  columna text not null,
  antes text not null,
  despues text not null
);
alter table public._respaldo_mojibake_0049 enable row level security;
revoke all on public._respaldo_mojibake_0049 from anon, authenticated;

do $$
declare
  col record;
  n bigint;
  total bigint := 0;
  patron constant text := '[ÃÂâ][\u0080-¿ŒœŠšŸŽžƒˆ˜–—‘’‚“”„†‡•…‰‹›€™]';
begin
  for col in
    select c.table_name, c.column_name
    from information_schema.columns c
    join information_schema.tables t
      on t.table_schema = c.table_schema and t.table_name = c.table_name
    where c.table_schema = 'public'
      and t.table_type = 'BASE TABLE'
      and c.table_name <> '_respaldo_mojibake_0049'
      and c.data_type in ('text', 'character varying')
  loop
    execute format(
      'insert into public._respaldo_mojibake_0049 (tabla, columna, antes, despues)
         select distinct %L, %L, %I, public.gf_reparar_mojibake(%I) from public.%I
         where %I ~ %L and public.gf_reparar_mojibake(%I) is distinct from %I',
      col.table_name, col.column_name, col.column_name, col.column_name, col.table_name,
      col.column_name, patron, col.column_name, col.column_name);
    execute format(
      'update public.%I set %I = public.gf_reparar_mojibake(%I)
         where %I ~ %L and public.gf_reparar_mojibake(%I) is distinct from %I',
      col.table_name, col.column_name, col.column_name,
      col.column_name, patron, col.column_name, col.column_name);
    get diagnostics n = row_count;
    total := total + n;
    if n > 0 then
      raise notice '%.%: % filas', col.table_name, col.column_name, n;
    end if;
  end loop;
  raise notice 'Total: % celdas reparadas', total;
end;
$$;

-- Registro en el historial, igual que scripts/aplicar_migraciones.mjs.
insert into supabase_migrations.schema_migrations (version, name)
values (to_char(now() at time zone 'utc', 'YYYYMMDDHH24MISS'), 'repara_texto_doble_codificado')
on conflict do nothing;

commit;
