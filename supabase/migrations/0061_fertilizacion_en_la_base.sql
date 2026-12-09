-- 0061: guía de fertilización desde la base (normalización, fase 5b).
--
-- La app leía la guía de un JSON en el código (supabase/fertilizacion_seed.json,
-- 600 KB) con los mismos datos que estas tablas. Desde ahora la lee de acá.
--
-- 1. fact_fenologia.nota_fertilizacion: la nota de la guía por especie y
--    macrozona. Era la nota original de fact_fenologia, y la 0059 la
--    reemplazó por la nota de la ficha (son dos notas distintas). Se restaura
--    con el texto que muestra la guía.
-- 2. fact_fert_programa.cada_dias: número de días entre aplicaciones, en vez
--    del texto "cada 30 días".
-- 3. dim_macrozonas.orden: de norte a sur (la guía elige Santiago-RM por
--    defecto y lista las macrozonas en ese orden).
-- 4. La macrozona pasa de cada comuna a su región: todas las comunas de una
--    región tienen la misma, así que dependía de la región y no de la
--    comuna. Reemplaza el mapeo región → macrozona que estaba en el código.
-- 5. dim_especies.alias_nutricion (el nombre de la especie en el Excel de
--    nutrición) pasa al archivo: la guía se cruza por especie_id.

begin;

-- 1
alter table public.fact_fenologia add column nota_fertilizacion text;
comment on column public.fact_fenologia.nota_fertilizacion is 'Nota de la guía de fertilización para la especie en la macrozona';
update public.fact_fenologia t set nota_fertilizacion = v.nota
from (values
  ('duraznero', 'TRA', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas.'),
  ('duraznero', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('cerezo', 'NOR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('cerezo', 'VAL', 'Suspender el N desde un mes antes de cosecha: retrasa la coloración y ablanda la fruta. El N de postcosecha va APENAS TERMINA LA COSECHA, con hoja todavía activa (dic-ene), no en otoño: aplicado tarde al suelo se lava y no alcanza a construir reservas. El Ca se absorbe principalmente en primavera, desde 25 días después de plena flor.'),
  ('cerezo', 'RM', 'Suspender el N desde un mes antes de cosecha: retrasa la coloración y ablanda la fruta. El N de postcosecha va APENAS TERMINA LA COSECHA, con hoja todavía activa (dic-ene), no en otoño: aplicado tarde al suelo se lava y no alcanza a construir reservas. El Ca se absorbe principalmente en primavera, desde 25 días después de plena flor.'),
  ('cerezo', 'CSU', 'Suspender el N desde un mes antes de cosecha: retrasa la coloración y ablanda la fruta. El N de postcosecha va APENAS TERMINA LA COSECHA, con hoja todavía activa (dic-ene), no en otoño: aplicado tarde al suelo se lava y no alcanza a construir reservas. El Ca se absorbe principalmente en primavera, desde 25 días después de plena flor.'),
  ('cerezo', 'TRA', 'Suspender el N desde un mes antes de cosecha: retrasa la coloración y ablanda la fruta. El N de postcosecha va APENAS TERMINA LA COSECHA, con hoja todavía activa (dic-ene), no en otoño: aplicado tarde al suelo se lava y no alcanza a construir reservas. El Ca se absorbe principalmente en primavera, desde 25 días después de plena flor.'),
  ('cerezo', 'SUR', 'Suspender el N desde un mes antes de cosecha: retrasa la coloración y ablanda la fruta. El N de postcosecha va APENAS TERMINA LA COSECHA, con hoja todavía activa (dic-ene), no en otoño: aplicado tarde al suelo se lava y no alcanza a construir reservas. El Ca se absorbe principalmente en primavera, desde 25 días después de plena flor.'),
  ('arandano', 'NOR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('arandano', 'VAL', 'pH 4.5-5.5 OBLIGATORIO. Usar SOLO fuentes acidificantes: sulfato de amonio, sulfato de potasio, sulfato de magnesio, yeso. PROHIBIDO: cal, cal dolomítica, ceniza, guano de gallina, nitrato de calcio y salitre (suben el pH y provocan clorosis férrica). El Bol. INIA 426 Cuadro 3.5 lo señala como la única excepción de pH del catálogo, junto al lupino.'),
  ('arandano', 'RM', 'pH 4.5-5.5 OBLIGATORIO. Usar SOLO fuentes acidificantes: sulfato de amonio, sulfato de potasio, sulfato de magnesio, yeso. PROHIBIDO: cal, cal dolomítica, ceniza, guano de gallina, nitrato de calcio y salitre (suben el pH y provocan clorosis férrica). El Bol. INIA 426 Cuadro 3.5 lo señala como la única excepción de pH del catálogo, junto al lupino.'),
  ('arandano', 'CSU', 'pH 4.5-5.5 OBLIGATORIO. Usar SOLO fuentes acidificantes: sulfato de amonio, sulfato de potasio, sulfato de magnesio, yeso. PROHIBIDO: cal, cal dolomítica, ceniza, guano de gallina, nitrato de calcio y salitre (suben el pH y provocan clorosis férrica). El Bol. INIA 426 Cuadro 3.5 lo señala como la única excepción de pH del catálogo, junto al lupino.'),
  ('arandano', 'TRA', 'pH 4.5-5.5 OBLIGATORIO. Usar SOLO fuentes acidificantes: sulfato de amonio, sulfato de potasio, sulfato de magnesio, yeso. PROHIBIDO: cal, cal dolomítica, ceniza, guano de gallina, nitrato de calcio y salitre (suben el pH y provocan clorosis férrica). El Bol. INIA 426 Cuadro 3.5 lo señala como la única excepción de pH del catálogo, junto al lupino.'),
  ('arandano', 'SUR', 'pH 4.5-5.5 OBLIGATORIO. Usar SOLO fuentes acidificantes: sulfato de amonio, sulfato de potasio, sulfato de magnesio, yeso. PROHIBIDO: cal, cal dolomítica, ceniza, guano de gallina, nitrato de calcio y salitre (suben el pH y provocan clorosis férrica). El Bol. INIA 426 Cuadro 3.5 lo señala como la única excepción de pH del catálogo, junto al lupino.'),
  ('ciruelo', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('damasco', 'NOR', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas.'),
  ('damasco', 'RM', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas.'),
  ('damasco', 'TRA', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas.'),
  ('damasco', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('nectarino', 'TRA', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas.'),
  ('nectarino', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('manzano', 'NOR', 'Vigilar la relación K:Ca. El exceso de K compite con la absorción de Ca y dispara el bitter pit. Si el huerto tiene historial de bitter pit, bajar el K y reforzar Ca foliar desde cuaja (Bol. INIA 426, p.91).'),
  ('manzano', 'VAL', 'Vigilar la relación K:Ca. El exceso de K compite con la absorción de Ca y dispara el bitter pit. Si el huerto tiene historial de bitter pit, bajar el K y reforzar Ca foliar desde cuaja (Bol. INIA 426, p.91).'),
  ('manzano', 'RM', 'Vigilar la relación K:Ca. El exceso de K compite con la absorción de Ca y dispara el bitter pit. Si el huerto tiene historial de bitter pit, bajar el K y reforzar Ca foliar desde cuaja (Bol. INIA 426, p.91).'),
  ('manzano', 'CSU', 'Vigilar la relación K:Ca. El exceso de K compite con la absorción de Ca y dispara el bitter pit. Si el huerto tiene historial de bitter pit, bajar el K y reforzar Ca foliar desde cuaja (Bol. INIA 426, p.91).'),
  ('manzano', 'TRA', 'Vigilar la relación K:Ca. El exceso de K compite con la absorción de Ca y dispara el bitter pit. Si el huerto tiene historial de bitter pit, bajar el K y reforzar Ca foliar desde cuaja (Bol. INIA 426, p.91).'),
  ('manzano', 'SUR', 'Vigilar la relación K:Ca. El exceso de K compite con la absorción de Ca y dispara el bitter pit. Si el huerto tiene historial de bitter pit, bajar el K y reforzar Ca foliar desde cuaja (Bol. INIA 426, p.91).'),
  ('peral', 'SUR', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas.'),
  ('limonero', 'TRA', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('limonero', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('naranjo', 'TRA', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('naranjo', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('mandarino', 'TRA', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('mandarino', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('pomelo', 'RM', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas.'),
  ('pomelo', 'CSU', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('pomelo', 'TRA', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('pomelo', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('nogal', 'NOR', 'Especie de altísima extracción: entre octubre y noviembre consume el 80-85% de sus necesidades anuales (Hirzel, INIA Quilamapu). Concentrar la fertilización en esos dos meses. El error más frecuente del país es sobreaplicar N.'),
  ('nogal', 'VAL', 'Especie de altísima extracción: entre octubre y noviembre consume el 80-85% de sus necesidades anuales (Hirzel, INIA Quilamapu). Concentrar la fertilización en esos dos meses. El error más frecuente del país es sobreaplicar N.'),
  ('nogal', 'RM', 'Especie de altísima extracción: entre octubre y noviembre consume el 80-85% de sus necesidades anuales (Hirzel, INIA Quilamapu). Concentrar la fertilización en esos dos meses. El error más frecuente del país es sobreaplicar N.'),
  ('nogal', 'CSU', 'Especie de altísima extracción: entre octubre y noviembre consume el 80-85% de sus necesidades anuales (Hirzel, INIA Quilamapu). Concentrar la fertilización en esos dos meses. El error más frecuente del país es sobreaplicar N.'),
  ('nogal', 'TRA', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas. Especie de altísima extracción: entre octubre y noviembre consume el 80-85% de sus necesidades anuales (Hirzel, INIA Quilamapu). Concentrar la fertilización en esos dos meses. El error más frecuente del país es sobreaplicar N.'),
  ('nogal', 'SUR', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas. Especie de altísima extracción: entre octubre y noviembre consume el 80-85% de sus necesidades anuales (Hirzel, INIA Quilamapu). Concentrar la fertilización en esos dos meses. El error más frecuente del país es sobreaplicar N.'),
  ('almendro', 'NOR', 'Floración muy temprana. La fertilización de otoño-invierno construye las reservas que sostienen esa floración: sin ella, la cuaja se resiente aunque no haya helada.'),
  ('almendro', 'VAL', 'Floración muy temprana. La fertilización de otoño-invierno construye las reservas que sostienen esa floración: sin ella, la cuaja se resiente aunque no haya helada.'),
  ('almendro', 'RM', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas. Floración muy temprana. La fertilización de otoño-invierno construye las reservas que sostienen esa floración: sin ella, la cuaja se resiente aunque no haya helada.'),
  ('almendro', 'CSU', 'Floración muy temprana. La fertilización de otoño-invierno construye las reservas que sostienen esa floración: sin ella, la cuaja se resiente aunque no haya helada.'),
  ('almendro', 'TRA', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas. Floración muy temprana. La fertilización de otoño-invierno construye las reservas que sostienen esa floración: sin ella, la cuaja se resiente aunque no haya helada.'),
  ('almendro', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('higuera', 'SUR', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas.'),
  ('granado', 'TRA', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas.'),
  ('granado', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('caqui', 'SUR', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas.'),
  ('vid', 'NOR', 'Reducir o suspender el N de postcosecha para no afectar la diferenciación de yemas ni la lignificación (Bol. INIA 426, p.89-90).'),
  ('vid', 'VAL', 'Reducir o suspender el N de postcosecha para no afectar la diferenciación de yemas ni la lignificación (Bol. INIA 426, p.89-90).'),
  ('vid', 'RM', 'Reducir o suspender el N de postcosecha para no afectar la diferenciación de yemas ni la lignificación (Bol. INIA 426, p.89-90).'),
  ('vid', 'CSU', 'Reducir o suspender el N de postcosecha para no afectar la diferenciación de yemas ni la lignificación (Bol. INIA 426, p.89-90).'),
  ('vid', 'TRA', 'Reducir o suspender el N de postcosecha para no afectar la diferenciación de yemas ni la lignificación (Bol. INIA 426, p.89-90).'),
  ('vid', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('olivo', 'NOR', 'El exceso de N baja la calidad del aceite. El K sube la calidad del aceite, la tasa de fotosíntesis y la productividad (Hirzel et al. 2013, INIA).'),
  ('olivo', 'VAL', 'El exceso de N baja la calidad del aceite. El K sube la calidad del aceite, la tasa de fotosíntesis y la productividad (Hirzel et al. 2013, INIA).'),
  ('olivo', 'RM', 'El exceso de N baja la calidad del aceite. El K sube la calidad del aceite, la tasa de fotosíntesis y la productividad (Hirzel et al. 2013, INIA).'),
  ('olivo', 'CSU', 'El exceso de N baja la calidad del aceite. El K sube la calidad del aceite, la tasa de fotosíntesis y la productividad (Hirzel et al. 2013, INIA).'),
  ('olivo', 'TRA', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas. El exceso de N baja la calidad del aceite. El K sube la calidad del aceite, la tasa de fotosíntesis y la productividad (Hirzel et al. 2013, INIA).'),
  ('olivo', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('frutilla', 'NOR', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('frambuesa', 'NOR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('frambuesa', 'VAL', 'Fructifica en madera del mismo año o del año anterior según el tipo (remontante o no). Alta relación de extracción entre biomasa total y fruta: la dosis parece alta para el rendimiento, y está correcta.'),
  ('frambuesa', 'RM', 'Fructifica en madera del mismo año o del año anterior según el tipo (remontante o no). Alta relación de extracción entre biomasa total y fruta: la dosis parece alta para el rendimiento, y está correcta.'),
  ('frambuesa', 'CSU', 'Fructifica en madera del mismo año o del año anterior según el tipo (remontante o no). Alta relación de extracción entre biomasa total y fruta: la dosis parece alta para el rendimiento, y está correcta.'),
  ('frambuesa', 'TRA', 'Fructifica en madera del mismo año o del año anterior según el tipo (remontante o no). Alta relación de extracción entre biomasa total y fruta: la dosis parece alta para el rendimiento, y está correcta.'),
  ('frambuesa', 'SUR', 'Fructifica en madera del mismo año o del año anterior según el tipo (remontante o no). Alta relación de extracción entre biomasa total y fruta: la dosis parece alta para el rendimiento, y está correcta.'),
  ('mora', 'NOR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('mora', 'VAL', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('kiwi', 'NOR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('kiwi', 'VAL', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas. Sus necesidades de K duplican a las de N (Bol. INIA 426, p.86). No aplicar N en postcosecha: la cosecha es tardía y el N tardío impide la lignificación de la madera.'),
  ('kiwi', 'RM', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas. Sus necesidades de K duplican a las de N (Bol. INIA 426, p.86). No aplicar N en postcosecha: la cosecha es tardía y el N tardío impide la lignificación de la madera.'),
  ('kiwi', 'CSU', 'Sus necesidades de K duplican a las de N (Bol. INIA 426, p.86). No aplicar N en postcosecha: la cosecha es tardía y el N tardío impide la lignificación de la madera.'),
  ('kiwi', 'TRA', 'Sus necesidades de K duplican a las de N (Bol. INIA 426, p.86). No aplicar N en postcosecha: la cosecha es tardía y el N tardío impide la lignificación de la madera.'),
  ('kiwi', 'SUR', 'Zona límite: sé prudente con el nitrógeno de primavera, porque adelanta la brotación y deja la flor expuesta a las heladas. Sus necesidades de K duplican a las de N (Bol. INIA 426, p.86). No aplicar N en postcosecha: la cosecha es tardía y el N tardío impide la lignificación de la madera.'),
  ('avellano', 'NOR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('avellano', 'VAL', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('avellano', 'SUR', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('nispero', 'TRA', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('nispero', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('chirimoya', 'NOR', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('chirimoya', 'RM', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('chirimoya', 'CSU', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('chirimoya', 'TRA', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('chirimoya', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('lucuma', 'NOR', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('lucuma', 'RM', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('lucuma', 'CSU', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('lucuma', 'TRA', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('lucuma', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('papayo_chileno', 'NOR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('papayo_chileno', 'RM', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('papayo_chileno', 'CSU', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('papayo_chileno', 'TRA', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('papayo_chileno', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('palto', 'NOR', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('palto', 'VAL', 'Muy sensible a suelos calcáreos y a la asfixia radicular. Priorizar el drenaje antes que la dosis. Sensible al cloruro: no usar muriato de potasio.'),
  ('palto', 'RM', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('palto', 'CSU', 'Solo en sectores muy protegidos de helada. Sin calendario confiable, usa el de la región vecina donde sí es cultivo habitual.'),
  ('palto', 'TRA', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.'),
  ('palto', 'SUR', 'No prospera en esta región. No es un problema de fertilización, es de clima: ningún abono lo corrige.')
) as v(especie_id, macrozona_id, nota)
where t.especie_id = v.especie_id and t.macrozona_id = v.macrozona_id;
do $$ begin
  if (select count(*) from public.fact_fenologia where nota_fertilizacion is not null) <> 107 then raise exception 'nota_fertilizacion'; end if;
end $$;

-- 2
alter table public.fact_fert_programa add column cada_dias smallint;
update public.fact_fert_programa set cada_dias = substring(frecuencia from '^cada ([0-9]+) días$')::smallint;
do $$ begin
  if exists (select 1 from public.fact_fert_programa where cada_dias is null) then raise exception 'frecuencia con otro formato'; end if;
end $$;
alter table public.fact_fert_programa alter column cada_dias set not null, drop column frecuencia;

-- 3
alter table public.dim_macrozonas add column orden smallint;
update public.dim_macrozonas m set orden = v.orden
from (values ('NOR', 1), ('VAL', 2), ('RM', 3), ('CSU', 4), ('TRA', 5), ('SUR', 6)) as v(macrozona_id, orden)
where m.macrozona_id = v.macrozona_id;
alter table public.dim_macrozonas alter column orden set not null, add constraint dim_macrozonas_orden_key unique (orden);

-- 4
do $$ begin
  if exists (select region from public.dim_comunas group by region having count(distinct macrozona_id) > 1 or count(distinct origen_macrozona) > 1)
  then raise exception 'una región tiene comunas en dos macrozonas'; end if;
end $$;
alter table public.dim_regiones add column macrozona_id text, add column origen_macrozona text;
update public.dim_regiones r set macrozona_id = c.macrozona_id, origen_macrozona = c.origen_macrozona
from (select distinct region, macrozona_id, origen_macrozona from public.dim_comunas) c
where c.region = r.region;
alter table public.dim_regiones
  alter column macrozona_id set not null,
  add constraint dim_regiones_macrozona_fkey foreign key (macrozona_id) references public.dim_macrozonas (macrozona_id) on update cascade on delete restrict;
comment on column public.dim_regiones.macrozona_id is 'Macrozona de la región (guía de fertilización y fenología)';
alter table public.dim_comunas drop column macrozona_id, drop column origen_macrozona;

-- 5
alter table archivo.dim_especies_excel add column alias_nutricion text;
update archivo.dim_especies_excel a set alias_nutricion = e.alias_nutricion from public.dim_especies e where e.especie_id = a.especie_id;
alter table public.dim_especies drop column alias_nutricion;

commit;
