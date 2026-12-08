-- Corrige el clima de referencia de las zonas con los registros de la
-- Dirección Meteorológica de Chile (climatologia.meteochile.gob.cl): récords y
-- normales 1991-2020 de "Temperatura Histórica Anual" de cada estación, y los
-- informes de heladas (publicaciones/heladas/heladasNNN<ESTACION>.pdf).
--
-- Solo se cambian valores con confianza alta o media, donde la fuente difiere
-- más allá de un margen razonable. No se tocan las horas de frío: no hay valor
-- publicado comparable para las estaciones (las de zona 11, 400-700 h, quedan
-- marcadas como dudosas en la nota).
--
--  zona | campo           | antes  | ahora  | estación DMC
--   3   | Tmin absoluta   | 2      | 0      | La Serena La Florida 290004 (récord 0,0)
--   6   | días de helada  | 20-40  | 15-35  | San Felipe (22 días/año)
--   7   | Tmin absoluta   | -6     | -7     | Pudahuel 330021 (récord -6,8)
--  11   | Tmax enero      | 23     | 20     | Pichilemu Ad. 340115 (enero 19,5-20,1)
--  11   | días de helada  | 5-15   | 0-3    | Tanumé (1 día/año; 15 de 26 años sin helada)
--  13   | Tmin absoluta   | -7     | -9     | Curicó 340031 (récord -9,8)
--  13   | días de helada  | 25-45  | 15-35  | Curicó (23 días/año)
--  15   | Tmin absoluta   | -8     | -9     | Chillán 360011 (récord -9,3)
--  15   | días de helada  | 30-50  | 15-35  | Chillán (24 días/año)
--  17   | Tmin absoluta   | -5     | -4     | Concepción Carriel Sur 360019 (récord -3,8)
--  17   | días de helada  | 5-15   | 2-8    | Concepción (5 días/año)
--  18   | días de helada  | 40-60  | 25-45  | Temuco Maquehue (33 días/año)
--  19   | Tmin absoluta   | -6     | -7     | Valdivia Pichoy 390006 (récord -7,2)
--  20   | Tmin absoluta   | -5     | -8     | Osorno Cañal Bajo 400009 (récord -8,9)
begin;

update public.fact_clima_zona as f
set t_min_absoluta_c = coalesce(v.tmin, f.t_min_absoluta_c),
    t_max_enero_c    = coalesce(v.tmax, f.t_max_enero_c),
    heladas_dias_min = coalesce(v.hmin, f.heladas_dias_min),
    heladas_dias_max = coalesce(v.hmax, f.heladas_dias_max),
    t_min_absoluta_nota = coalesce(v.nota, f.t_min_absoluta_nota),
    fuente = f.fuente || ' · Corregido con DMC (climatologia.meteochile.gob.cl), dic 2026'
from (values
  (3,  0::numeric,  null::numeric, null::int, null::int, 'DMC La Serena La Florida: récord 0,0 °C'),
  (6,  null, null, 15, 35, null),
  (7,  -7, null, null, null, 'DMC Pudahuel: récord -6,8 °C (1976)'),
  (11, null, 20, 0, 3, 'Horas de frío 400-700 sin fuente publicada; con mínimas de julio de 7-8 °C podrían ser menores'),
  (13, -9, null, 15, 35, 'DMC Curicó: récord -9,8 °C'),
  (15, -9, null, 15, 35, 'DMC Chillán: récord -9,3 °C (30-06-2025)'),
  (17, -4, null, 2, 8, 'DMC Concepción Carriel Sur: récord -3,8 °C (1976)'),
  (18, null, null, 25, 45, null),
  (19, -7, null, null, null, 'DMC Valdivia Pichoy: récord -7,2 °C'),
  (20, -8, null, null, null, 'DMC Osorno Cañal Bajo: récord -8,9 °C (2025)')
) as v(zona, tmin, tmax, hmin, hmax, nota)
where f.zona_agro_id = v.zona;

-- Textos que muestra la app (dim_zonas_agro) y la columna por comuna.
update public.dim_zonas_agro as z
set t_min_absoluta   = coalesce(v.tmin, z.t_min_absoluta),
    t_max_enero      = coalesce(v.tmax, z.t_max_enero),
    heladas_dias_ano = coalesce(v.hel, z.heladas_dias_ano)
from (values
  (3,  '0°C', null, null),
  (6,  null, null, '15-35 días'),
  (7,  '-7°C', null, null),
  (11, null, '20°C', '0-3 días'),
  (13, '-9°C', null, '15-35 días'),
  (15, '-9°C', null, '15-35 días'),
  (17, '-4°C', null, '2-8 días'),
  (18, null, null, '25-45 días'),
  (19, '-7°C', null, null),
  (20, '-8°C', null, null)
) as v(zona, tmin, tmax, hel)
where z.zona_agro_id = v.zona;

update public.dim_comunas as c
set heladas = z.heladas_dias_ano
from public.dim_zonas_agro as z
where c.zona_agro_id = z.zona_agro_id
  and z.zona_agro_id in (6, 11, 13, 15, 17, 18)
  and c.heladas is distinct from z.heladas_dias_ano;

commit;
