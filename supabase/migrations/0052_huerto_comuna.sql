-- Comuna de cada huerto, fijada por el usuario.
--
-- La zona de un huerto se deducía del centroide de comuna más cercano a su
-- polígono. En los bordes eso puede elegir la comuna vecina, y con ella otra
-- zona agroclimática (p. ej. un huerto en el límite Pichilemu/Marchigüe/Lolol).
-- Como la zona decide qué especies se pueden plantar, el usuario puede fijar la
-- comuna correcta. NULL = no la fijó: se sigue usando el centroide más cercano.
--
-- El nombre se valida en la acción (lib/huerto/huertos.ts) contra el catálogo
-- con que la app resuelve la zona (lib/agronomy/comunas.ts), no contra
-- dim_comunas: tres comunas se escriben distinto en una y otra fuente
-- (Llay-Llay, Til Til, Puerto Natales) y un check aquí rechazaría nombres válidos.
alter table public.gf_huertos add column if not exists comuna text;

comment on column public.gf_huertos.comuna is
  'Comuna fijada por el usuario para evaluar la zona del huerto. NULL: se usa el centroide de comuna más cercano al polígono.';
