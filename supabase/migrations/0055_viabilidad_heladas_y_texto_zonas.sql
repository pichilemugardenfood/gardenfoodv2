-- 1) Perennes sensibles a helada (cítricos, olivo, papayo chileno): pasan de SÍ a
--    RIESGO donde la mínima absoluta de la zona (fact_clima_zona, ya corregida
--    con la DMC en 0054) baja de la temperatura que daña a la planta según el
--    Excel (especies_bc.temp_minima / t_limite_ficha). Regla conservadora: solo
--    baja de SÍ a RIESGO (se puede plantar, con aviso), nunca a NO, y solo con
--    la mínima estrictamente bajo el umbral. 25 filas.
-- 2) especies_bc.zonas_recomendadas se reescribe desde la matriz de
--    viabilidad. El texto libre contradecía la matriz en 51 casos (p. ej. palto
--    "11 SÍ", cítricos "6,8,10,13 SÍ" en zonas con -7 °C). 30 especies.
-- Ambas cosas dejan la base igual a lib/agronomy/viabilidad.ts.
begin;

update public.fact_viabilidad_zona as f
set viabilidad = v.viabilidad, razon = v.razon
from (values
  ('limonero|4', 'RIESGO', 'Heladas de hasta −4 °C en la zona (registro DMC/INIA) y la planta se daña desde −3 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('limonero|7', 'RIESGO', 'Heladas de hasta −7 °C en la zona (registro DMC/INIA) y la planta se daña desde −3 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('limonero|9', 'RIESGO', 'Heladas de hasta −4 °C en la zona (registro DMC/INIA) y la planta se daña desde −3 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('limonero|12', 'RIESGO', 'Heladas de hasta −5 °C en la zona (registro DMC/INIA) y la planta se daña desde −3 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('limonero|17', 'RIESGO', 'Heladas de hasta −4 °C en la zona (registro DMC/INIA) y la planta se daña desde −3 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('naranjo|2', 'RIESGO', 'Heladas de hasta −3 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('naranjo|4', 'RIESGO', 'Heladas de hasta −4 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('naranjo|7', 'RIESGO', 'Heladas de hasta −7 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('naranjo|9', 'RIESGO', 'Heladas de hasta −4 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('naranjo|12', 'RIESGO', 'Heladas de hasta −5 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('naranjo|17', 'RIESGO', 'Heladas de hasta −4 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('mandarino|7', 'RIESGO', 'Heladas de hasta −7 °C en la zona (registro DMC/INIA) y la planta se daña desde −4 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('mandarino|12', 'RIESGO', 'Heladas de hasta −5 °C en la zona (registro DMC/INIA) y la planta se daña desde −4 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('pomelo|2', 'RIESGO', 'Heladas de hasta −3 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('pomelo|4', 'RIESGO', 'Heladas de hasta −4 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('pomelo|7', 'RIESGO', 'Heladas de hasta −7 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('pomelo|9', 'RIESGO', 'Heladas de hasta −4 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('pomelo|12', 'RIESGO', 'Heladas de hasta −5 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('pomelo|17', 'RIESGO', 'Heladas de hasta −4 °C en la zona (registro DMC/INIA) y la planta se daña desde −2 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('olivo|13', 'RIESGO', 'Heladas de hasta −9 °C en la zona (registro DMC/INIA) y la planta se daña desde −7 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('olivo|15', 'RIESGO', 'Heladas de hasta −9 °C en la zona (registro DMC/INIA) y la planta se daña desde −7 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('olivo|16', 'RIESGO', 'Heladas de hasta −8 °C en la zona (registro DMC/INIA) y la planta se daña desde −7 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('olivo|18', 'RIESGO', 'Heladas de hasta −8 °C en la zona (registro DMC/INIA) y la planta se daña desde −7 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('papayo_chileno|4', 'RIESGO', 'Heladas de hasta −4 °C en la zona (registro DMC/INIA) y la planta se daña desde 0 °C: plantar en lugar abrigado y cubrir en noches de helada'),
  ('papayo_chileno|5', 'RIESGO', 'Heladas de hasta −2 °C en la zona (registro DMC/INIA) y la planta se daña desde 0 °C: plantar en lugar abrigado y cubrir en noches de helada')
) as v(clave, viabilidad, razon)
where f.clave = v.clave;

update public.especies_bc as e
set zonas_recomendadas = v.texto
from (values
  ('duraznero', '4-18 SÍ (2-3,19-20 RIESGO; 1 NO)'),
  ('ciruelo', '4-18 SÍ (2-3,19-20 RIESGO; 1 NO)'),
  ('cerezo', '8-20 SÍ (4-7 RIESGO; 1-3 NO)'),
  ('damasco', '2,4-18 SÍ (1,3,19-20 RIESGO)'),
  ('nectarino', '4-18 SÍ (2-3,19-20 RIESGO; 1 NO)'),
  ('manzano', '5-20 SÍ (2,4 RIESGO; 1,3 NO)'),
  ('peral', '5-18 SÍ (2,4,19-20 RIESGO; 1,3 NO)'),
  ('membrillo', '2-18 SÍ (1,19-20 RIESGO)'),
  ('limonero', '1-3,5,11 SÍ (4,7,9,12,17 RIESGO; 6,8,10,13-16,18-20 NO)'),
  ('naranjo', '1,3,5,11 SÍ (2,4,7,9,12,17 RIESGO; 6,8,10,13-16,18-20 NO)'),
  ('mandarino', '1-5,9,11,17 SÍ (7,12 RIESGO; 6,8,10,13-16,18-20 NO)'),
  ('pomelo', '1,3,5,11 SÍ (2,4,7,9,12,17 RIESGO; 6,8,10,13-16,18-20 NO)'),
  ('nogal', '6-18 SÍ (4-5,19-20 RIESGO; 1-3 NO)'),
  ('almendro', '2-18 SÍ (1,20 RIESGO; 19 NO)'),
  ('higuera', '2-18 SÍ (1,20 RIESGO; 19 NO)'),
  ('granado', '2-18 SÍ (1,20 RIESGO; 19 NO)'),
  ('caqui', '2-18 SÍ (1,19-20 RIESGO)'),
  ('vid', '2-18 SÍ (1,20 RIESGO; 19 NO)'),
  ('arandano', '4-5,8-20 SÍ (2-3,6-7 RIESGO; 1 NO)'),
  ('olivo', '2-12,14,17 SÍ (1,13,15-16,18 RIESGO; 19-20 NO)'),
  ('frutilla', '3-19 SÍ (1-2,20 RIESGO)'),
  ('frambuesa', '5-19 SÍ (3-4,20 RIESGO; 1-2 NO)'),
  ('mora', '6-19 SÍ (3-5,20 RIESGO; 1-2 NO)'),
  ('kiwi', '8-17 SÍ (5-7,18-19 RIESGO; 1-4,20 NO)'),
  ('avellano', '6-19 SÍ (5,20 RIESGO; 1-4 NO)'),
  ('nispero', '1-13 SÍ (14-15,17 RIESGO; 16,18-20 NO)'),
  ('chirimoya', '3,5 SÍ (1-2,4,9 RIESGO; 6-8,10-20 NO)'),
  ('lucuma', '3-5 SÍ (1-2,6-10,12 RIESGO; 11,13-20 NO)'),
  ('papayo_chileno', '3 SÍ (2,4-5,9,11 RIESGO; 1,6-8,10,12-20 NO)'),
  ('palto', '3-5,9 SÍ (1-2,6-8,10,12-13,17 RIESGO; 11,14-16,18-20 NO)')
) as v(especie_id, texto)
where e.especie_id = v.especie_id;

commit;
