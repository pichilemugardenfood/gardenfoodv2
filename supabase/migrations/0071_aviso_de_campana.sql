-- 0071: el texto del aviso de campaña que se ve en Planes se edita desde el panel.
-- Si queda vacío (null), la app escribe el texto estándar a partir de los datos
-- de la campaña. El texto puede llevar {arboles}, {descuento} y {hasta}, que se
-- reemplazan por los valores vigentes: así no se desfasa al cambiar la campaña.
alter table public.gf_campanas
  add column aviso text check (aviso is null or char_length(btrim(aviso)) between 1 and 600);
comment on column public.gf_campanas.aviso is
  'Texto del aviso de campaña en Planes. Null = texto estándar. Admite {arboles}, {descuento} y {hasta}.';
alter table public.gf_campanas
  add constraint gf_campanas_nombre_largo check (char_length(btrim(nombre)) between 1 and 60);

-- La vista se había creado con `c.*`, que queda fijo al crearla: se rehace para que incluya `aviso`.
create or replace view public.v_campana_vigente with (security_invoker = true) as
select c.*
from public.gf_campanas c
where c.activa
  and c.desde <= (now() at time zone 'America/Santiago')::date
  and (c.hasta is null or c.hasta >= (now() at time zone 'America/Santiago')::date);

-- El plan Gratis deja leer las 30 fichas pero solo plantar especies fáciles: se dice así.
update public.gf_planes
   set incluye = array_replace(incluye, 'Fichas de las 30 especies', 'Fichas de las 30 especies, para consultar')
 where clave = 'gratuito';
