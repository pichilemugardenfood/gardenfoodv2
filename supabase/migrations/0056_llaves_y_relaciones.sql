-- Fase 1 de normalización: llaves y relaciones.
--
-- 1) Especies: la clave con que la app guarda una especie es
--    dim_especies.alias_riego ("Palto", "Arandano", "Níspero Japonés"): es la
--    única columna que coincide con todas las claves del código. Se declara
--    única y no nula, y las tablas de usuario pasan a tener llave foránea a
--    ella. Antes guardaban texto libre: nada impedía una especie inexistente.
-- 2) Comunas: dim_comunas.comuna (nombre oficial) se declara única, y
--    perfiles.comuna y gf_huertos.comuna pasan a tener llave foránea a ella.
-- 3) Zona de cada comuna: dim_comunas.zona_agro_id estaba vacía en 217 de 346
--    comunas (la app la sacaba de una copia en el código). Se completa:
--    189 con la zona propuesta del Excel (zona_agro_propuesta_id) y 28 sin dato
--    en la fuente, con la zona que usa la app. Luego pasa a NOT NULL.
-- 4) Viabilidad: llave natural (especie_id, zona_agro_id) única y valores
--    restringidos a SÍ / RIESGO / NO.
--
-- ON UPDATE CASCADE: si se corrige un nombre en la tabla maestra, se corrige
-- en los datos de los usuarios. ON DELETE RESTRICT: no se puede borrar una
-- especie o comuna que alguien usa.
begin;

-- 1) Especies
alter table public.dim_especies alter column alias_riego set not null;
alter table public.dim_especies add constraint dim_especies_alias_riego_key unique (alias_riego);
comment on column public.dim_especies.alias_riego is
  'Clave de la especie en la app y en las tablas de usuario (llave foránea). Única.';

alter table public.gf_arboles add constraint gf_arboles_especie_fkey
  foreign key (especie) references public.dim_especies (alias_riego) on update cascade on delete restrict;
alter table public.gf_cultivos add constraint gf_cultivos_especie_fkey
  foreign key (especie) references public.dim_especies (alias_riego) on update cascade on delete restrict;
alter table public.gf_tareas add constraint gf_tareas_especie_fkey
  foreign key (especie) references public.dim_especies (alias_riego) on update cascade on delete restrict;
alter table public.gf_registro add constraint gf_registro_especie_fkey
  foreign key (especie) references public.dim_especies (alias_riego) on update cascade on delete restrict;
alter table public.gf_aplicaciones add constraint gf_aplicaciones_especie_fkey
  foreign key (especie) references public.dim_especies (alias_riego) on update cascade on delete restrict;

-- 2) Comunas
alter table public.dim_comunas add constraint dim_comunas_comuna_key unique (comuna);
alter table public.perfiles add constraint perfiles_comuna_fkey
  foreign key (comuna) references public.dim_comunas (comuna) on update cascade on delete restrict;
alter table public.gf_huertos add constraint gf_huertos_comuna_fkey
  foreign key (comuna) references public.dim_comunas (comuna) on update cascade on delete restrict;

-- 3) Zona de cada comuna, completa y obligatoria
update public.dim_comunas as c
set zona_agro_id = v.zona,
    origen_zona_agro = case v.origen
      when 'propuesta' then 'Propuesta GARDENFOOD adoptada (Excel, zona_agro_propuesta_id)'
      else 'Asignada por la app: la fuente no trae zona para esta comuna'
    end
from (values
  ('Putre', 1, 'app'),
  ('General Lagos', 1, 'app'),
  ('San Pedro de Atacama', 2, 'app'),
  ('Punta Arenas', 20, 'app'),
  ('Laguna Blanca', 20, 'app'),
  ('San Gregorio', 20, 'app'),
  ('Cabo de Hornos', 20, 'app'),
  ('Porvenir', 20, 'app'),
  ('Primavera', 20, 'app'),
  ('Timaukel', 20, 'app'),
  ('Natales', 20, 'app'),
  ('Torres del Paine', 20, 'app'),
  ('Ollagüe', 2, 'app'),
  ('Río Verde', 20, 'app'),
  ('Antártica', 20, 'app'),
  ('Colchane', 1, 'app'),
  ('Isla de Pascua', 5, 'app'),
  ('Guaitecas', 20, 'app'),
  ('Rauco', 13, 'propuesta'),
  ('Lago Verde', 20, 'app'),
  ('Cisnes', 20, 'app'),
  ('Galvarino', 18, 'propuesta'),
  ('Cochrane', 20, 'app'),
  ('O''Higgins', 20, 'app'),
  ('Tortel', 20, 'app'),
  ('Chile Chico', 20, 'app'),
  ('Juan Fernández', 5, 'app'),
  ('Aysén', 20, 'app'),
  ('Río Ibáñez', 20, 'app'),
  ('Quintero', 5, 'propuesta'),
  ('El Bosque', 8, 'propuesta'),
  ('Papudo', 5, 'propuesta'),
  ('Curacautín', 18, 'propuesta'),
  ('Huechuraba', 7, 'propuesta'),
  ('Pencahue', 14, 'propuesta'),
  ('Antofagasta', 1, 'propuesta'),
  ('Mejillones', 1, 'propuesta'),
  ('Sierra Gorda', 2, 'propuesta'),
  ('Taltal', 1, 'propuesta'),
  ('Calama', 2, 'propuesta'),
  ('Tocopilla', 1, 'propuesta'),
  ('Caldera', 3, 'propuesta'),
  ('Diego de Almagro', 2, 'propuesta'),
  ('Andacollo', 4, 'propuesta'),
  ('Canela', 3, 'propuesta'),
  ('Punitaqui', 4, 'propuesta'),
  ('Cerrillos', 8, 'propuesta'),
  ('Cerro Navia', 7, 'propuesta'),
  ('Independencia', 7, 'propuesta'),
  ('La Cisterna', 8, 'propuesta'),
  ('La Granja', 8, 'propuesta'),
  ('La Pintana', 8, 'propuesta'),
  ('La Reina', 8, 'propuesta'),
  ('Lo Barnechea', 8, 'propuesta'),
  ('Lo Espejo', 8, 'propuesta'),
  ('Lo Prado', 7, 'propuesta'),
  ('Macul', 8, 'propuesta'),
  ('Pedro Aguirre Cerda', 8, 'propuesta'),
  ('Pudahuel', 7, 'propuesta'),
  ('Quilicura', 7, 'propuesta'),
  ('Quinta Normal', 7, 'propuesta'),
  ('Recoleta', 7, 'propuesta'),
  ('Renca', 7, 'propuesta'),
  ('San Miguel', 8, 'propuesta'),
  ('Vitacura', 8, 'propuesta'),
  ('San Pedro', 9, 'propuesta'),
  ('El Monte', 8, 'propuesta'),
  ('Padre Hurtado', 8, 'propuesta'),
  ('Codegua', 10, 'propuesta'),
  ('Coinco', 10, 'propuesta'),
  ('Malloa', 10, 'propuesta'),
  ('Mostazal', 10, 'propuesta'),
  ('Olivar', 10, 'propuesta'),
  ('Pichidegua', 12, 'propuesta'),
  ('Quinta de Tilcoco', 10, 'propuesta'),
  ('San Vicente', 12, 'propuesta'),
  ('La Estrella', 11, 'propuesta'),
  ('Litueche', 11, 'propuesta'),
  ('Navidad', 11, 'propuesta'),
  ('Paredones', 11, 'propuesta'),
  ('Lolol', 10, 'propuesta'),
  ('Nancagua', 10, 'propuesta'),
  ('Palmilla', 10, 'propuesta'),
  ('Peralillo', 10, 'propuesta'),
  ('Placilla', 10, 'propuesta'),
  ('Pumanque', 11, 'propuesta'),
  ('Curepto', 11, 'propuesta'),
  ('Empedrado', 11, 'propuesta'),
  ('Maule', 14, 'propuesta'),
  ('Pelarco', 14, 'propuesta'),
  ('San Rafael', 14, 'propuesta'),
  ('Chanco', 11, 'propuesta'),
  ('Pelluhue', 11, 'propuesta'),
  ('Retiro', 14, 'propuesta'),
  ('Villa Alegre', 14, 'propuesta'),
  ('Yerbas Buenas', 14, 'propuesta'),
  ('Alhué', 12, 'propuesta'),
  ('Calbuco', 20, 'propuesta'),
  ('Fresia', 20, 'propuesta'),
  ('Los Muermos', 20, 'propuesta'),
  ('Llanquihue', 20, 'propuesta'),
  ('Castro', 20, 'propuesta'),
  ('Ancud', 20, 'propuesta'),
  ('Chonchi', 20, 'propuesta'),
  ('Dalcahue', 20, 'propuesta'),
  ('Quemchi', 20, 'propuesta'),
  ('Quinchao', 20, 'propuesta'),
  ('Puerto Octay', 20, 'propuesta'),
  ('Puyehue', 20, 'propuesta'),
  ('San Juan de la Costa', 20, 'propuesta'),
  ('San Pablo', 20, 'propuesta'),
  ('Palena', 20, 'propuesta'),
  ('María Elena', 2, 'propuesta'),
  ('Chañaral', 3, 'propuesta'),
  ('Río Hurtado', 4, 'propuesta'),
  ('Conchalí', 7, 'propuesta'),
  ('Estación Central', 8, 'propuesta'),
  ('Peñalolén', 8, 'propuesta'),
  ('San Joaquín', 8, 'propuesta'),
  ('San Ramón', 8, 'propuesta'),
  ('Doñihue', 10, 'propuesta'),
  ('Chépica', 10, 'propuesta'),
  ('Constitución', 11, 'propuesta'),
  ('Río Claro', 14, 'propuesta'),
  ('Hualañé', 13, 'propuesta'),
  ('Licantén', 11, 'propuesta'),
  ('Vichuquén', 11, 'propuesta'),
  ('Santa Juana', 16, 'propuesta'),
  ('Cochamó', 20, 'propuesta'),
  ('Maullín', 20, 'propuesta'),
  ('Curaco de Vélez', 20, 'propuesta'),
  ('Puqueldón', 20, 'propuesta'),
  ('Queilén', 20, 'propuesta'),
  ('Quellón', 20, 'propuesta'),
  ('Río Negro', 20, 'propuesta'),
  ('Chaitén', 20, 'propuesta'),
  ('Futaleufú', 20, 'propuesta'),
  ('Hualaihué', 20, 'propuesta'),
  ('Iquique', 1, 'propuesta'),
  ('Alto Hospicio', 1, 'propuesta'),
  ('Pozo Almonte', 2, 'propuesta'),
  ('Huara', 2, 'propuesta'),
  ('Pica', 2, 'propuesta'),
  ('Rinconada', 6, 'propuesta'),
  ('Zapallar', 5, 'propuesta'),
  ('Calera', 5, 'propuesta'),
  ('Nogales', 5, 'propuesta'),
  ('San Antonio', 5, 'propuesta'),
  ('Algarrobo', 5, 'propuesta'),
  ('Cartagena', 5, 'propuesta'),
  ('El Quisco', 5, 'propuesta'),
  ('El Tabo', 5, 'propuesta'),
  ('Santo Domingo', 5, 'propuesta'),
  ('San Pedro de la Paz', 17, 'propuesta'),
  ('San Ignacio', 15, 'propuesta'),
  ('Ninhue', 15, 'propuesta'),
  ('Portezuelo', 15, 'propuesta'),
  ('Treguaco', 15, 'propuesta'),
  ('Florida', 16, 'propuesta'),
  ('Hualqui', 16, 'propuesta'),
  ('Lota', 17, 'propuesta'),
  ('Penco', 17, 'propuesta'),
  ('Talcahuano', 17, 'propuesta'),
  ('Lebu', 17, 'propuesta'),
  ('Arauco', 17, 'propuesta'),
  ('Contulmo', 17, 'propuesta'),
  ('Curanilahue', 17, 'propuesta'),
  ('Antuco', 16, 'propuesta'),
  ('Laja', 16, 'propuesta'),
  ('Negrete', 16, 'propuesta'),
  ('Quilaco', 16, 'propuesta'),
  ('Quilleco', 16, 'propuesta'),
  ('San Rosendo', 16, 'propuesta'),
  ('Tucapel', 16, 'propuesta'),
  ('Carahue', 18, 'propuesta'),
  ('Cunco', 18, 'propuesta'),
  ('Curarrehue', 18, 'propuesta'),
  ('Gorbea', 18, 'propuesta'),
  ('Loncoche', 18, 'propuesta'),
  ('Melipeuco', 18, 'propuesta'),
  ('Nueva Imperial', 18, 'propuesta'),
  ('Perquenco', 18, 'propuesta'),
  ('Saavedra', 18, 'propuesta'),
  ('Teodoro Schmidt', 18, 'propuesta'),
  ('Cholchol', 18, 'propuesta'),
  ('Collipulli', 18, 'propuesta'),
  ('Ercilla', 18, 'propuesta'),
  ('Lonquimay', 18, 'propuesta'),
  ('Los Sauces', 18, 'propuesta'),
  ('Lumaco', 18, 'propuesta'),
  ('Renaico', 18, 'propuesta'),
  ('Corral', 19, 'propuesta'),
  ('Lanco', 19, 'propuesta'),
  ('Los Lagos', 19, 'propuesta'),
  ('Mariquina', 19, 'propuesta'),
  ('Panguipulli', 19, 'propuesta'),
  ('Lago Ranco', 19, 'propuesta'),
  ('Camiña', 2, 'propuesta'),
  ('Concón', 5, 'propuesta'),
  ('Puchuncaví', 5, 'propuesta'),
  ('Santa María', 6, 'propuesta'),
  ('Ránquil', 15, 'propuesta'),
  ('Ñiquén', 15, 'propuesta'),
  ('San Fabián', 15, 'propuesta'),
  ('San Nicolás', 15, 'propuesta'),
  ('Hualpén', 17, 'propuesta'),
  ('Los Álamos', 17, 'propuesta'),
  ('Tirúa', 17, 'propuesta'),
  ('Santa Bárbara', 16, 'propuesta'),
  ('Alto Biobío', 16, 'propuesta'),
  ('Pitrufquén', 18, 'propuesta'),
  ('Toltén', 18, 'propuesta'),
  ('Purén', 18, 'propuesta'),
  ('Traiguén', 18, 'propuesta'),
  ('Máfil', 19, 'propuesta'),
  ('San José de Maipo', 8, 'propuesta'),
  ('Coyhaique', 20, 'app')
) as v(comuna, zona, origen)
where c.comuna = v.comuna and c.zona_agro_id is null;

alter table public.dim_comunas alter column zona_agro_id set not null;

-- 4) Viabilidad
alter table public.fact_viabilidad_zona alter column especie_id set not null;
alter table public.fact_viabilidad_zona alter column zona_agro_id set not null;
alter table public.fact_viabilidad_zona alter column viabilidad set not null;
alter table public.fact_viabilidad_zona add constraint fact_viabilidad_zona_especie_zona_key unique (especie_id, zona_agro_id);
alter table public.fact_viabilidad_zona add constraint fact_viabilidad_zona_viabilidad_check
  check (viabilidad in ('SÍ', 'RIESGO', 'NO'));

commit;
