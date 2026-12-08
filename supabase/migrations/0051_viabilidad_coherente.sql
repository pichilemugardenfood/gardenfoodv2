-- Alinea public.fact_viabilidad_zona con lib/agronomy/viabilidad.ts, que es lo
-- que la app usa para bloquear especies por zona. Generado comparando ambas
-- fuentes fila a fila (scripts/auditar_coherencia_viabilidad.mjs); solo toca las
-- 5 filas que diferían.
--
-- Cambios de veredicto revisados:
--   palto|11, lucuma|11, chirimoya|11 -> NO: la costa de O'Higgins (zona 11) tiene
--     la máxima de enero más baja del catálogo (23 °C, igual que la zona 17, donde
--     lúcuma y chirimoya ya eran NO). Les falta calor para cuajar y madurar.
--   mora|5 -> RIESGO: pide ~700 horas de frío y la zona junta 300-600.
--   olivo|20 -> NO: la razón ya decía que no, pero el veredicto quedó en SÍ.
begin;

update public.fact_viabilidad_zona as f
set viabilidad = v.viabilidad, razon = v.razon
from (values
  ('olivo|20', 'NO', 'Clima demasiado frío y lluvioso (Osorno-Aysén-Magallanes) — el olivo necesita verano seco y cálido'),
  ('mora|5', 'RIESGO', 'Pocas horas de frío para la mora (pide unas 700): brota y produce de forma irregular'),
  ('chirimoya|11', 'NO', 'Costa de O''Higgins: verano demasiado fresco para que cuaje y madure'),
  ('lucuma|11', 'NO', 'Costa de O''Higgins: verano demasiado fresco para que el fruto madure'),
  ('palto|11', 'NO', 'Costa y secano de O''Higgins: le falta calor para cuajar y madurar, y hiela en el secano interior')
) as v(clave, viabilidad, razon)
where f.clave = v.clave;

commit;
