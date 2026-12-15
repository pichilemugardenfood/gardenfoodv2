-- 0068: planes como dato, campaña de lanzamiento y lista fundador.
--
-- Hasta ahora los planes vivían en el código (lib/payments/plans.ts) y el cupo
-- del plan gratuito estaba escrito a mano en un trigger. Desde aquí:
--
--   gf_planes            los planes, sus precios y lo que permite cada uno
--   gf_campanas          una campaña que, mientras está vigente, sube el cupo
--                        de árboles del plan gratuito (y nada más, salvo que
--                        se le pida); se prende y apaga sin tocar código
--   gf_lista_fundador    quién se anotó durante la campaña, con qué plan en
--                        mente y qué descuento se le prometió
--   gf_acceso_de(uid)    ÚNICA definición de lo que puede hacer una persona:
--                        la usan los triggers de cupo y la app
--
-- Los planes pasan a llamarse gratuito, basico, intermedio y full
-- (huertero -> basico, cosecha -> intermedio).
--
-- Al terminar la campaña nadie pierde árboles: los triggers solo frenan los
-- que se agregan de más, no tocan lo que ya existe.

begin;

-- 1. Planes ------------------------------------------------------------------
create table public.gf_planes (
  clave text primary key check (clave ~ '^[a-z]+$'),
  orden smallint not null unique,
  nombre text not null,
  para_quien text not null,
  publico boolean not null default true,
  de_pago boolean not null,
  precio_mensual integer not null check (precio_mensual >= 0),
  precio_anual integer not null check (precio_anual >= 0),
  limite_arboles integer check (limite_arboles > 0),
  limite_huertos integer check (limite_huertos > 0),
  especies text not null check (especies in ('faciles', 'todas')),
  dias_calendario integer check (dias_calendario > 0),
  logros_libres integer check (logros_libres >= 0),
  analitica boolean not null,
  anuncios boolean not null,
  yema_completo boolean not null,
  incluye text[] not null default '{}',
  proximamente text[] not null default '{}',
  check (de_pago = (precio_mensual > 0)),
  check (de_pago = (precio_anual > 0))
);
comment on table public.gf_planes is 'Planes de AgroFrutal: precio (CLP, con IVA) y lo que permite cada uno. Un límite en null significa sin límite.';
comment on column public.gf_planes.publico is 'Se muestra en /pricing. El plan admin no.';
comment on column public.gf_planes.especies is 'faciles: solo especies de dificultad Fácil. todas: las 30.';
comment on column public.gf_planes.dias_calendario is 'Días de agenda hacia adelante desde hoy; null = toda la temporada.';
comment on column public.gf_planes.logros_libres is 'Cuántos logros se ven; null = todos.';
comment on column public.gf_planes.anuncios is 'Ve anuncios patrocinados (solo en Explorar).';
comment on column public.gf_planes.incluye is 'Lo que se anuncia del plan y ya existe en la app.';
comment on column public.gf_planes.proximamente is 'Lo que se anuncia del plan y todavía no existe.';

insert into public.gf_planes
  (clave, orden, nombre, para_quien, publico, de_pago, precio_mensual, precio_anual, limite_arboles, limite_huertos, especies, dias_calendario, logros_libres, analitica, anuncios, yema_completo, incluye, proximamente)
values
  ('gratuito', 1, 'Gratis', 'Para probar con tus primeros árboles', true, false, 0, 0, 1, 1, 'faciles', 14, 3, false, true, false,
   array['Tareas de esta semana con litros de riego', 'Calendario de 14 días', 'Fichas de las 30 especies', 'Registro de cosechas', 'Yema: semana 1 de Raíz'],
   '{}'),
  ('basico', 2, 'Básico', 'Para empezar con frutales fáciles', true, true, 2990, 24990, 15, 1, 'faciles', null, null, false, true, false,
   array['Calendario de toda la temporada', 'Registro de cosechas', 'Todos los logros'],
   '{}'),
  ('intermedio', 3, 'Intermedio', 'Para el huerto completo', true, true, 5990, 47990, null, 3, 'todas', null, null, true, false, false,
   array['Todo lo de Básico', 'Las 30 especies: fáciles, moderadas y avanzadas (cerezo, manzano, palto…)', 'Sin anuncios', 'Analítica de cosechas'],
   array['Avisos de helada y riego por correo', 'Exportar tus registros', 'Mi temporada: informe para asesoría', '10% en productos de socios']),
  ('full', 4, 'Full', 'Para aprender y ser parte del club', true, true, 10990, 87990, null, 3, 'todas', null, null, true, false, true,
   array['Todo lo de Intermedio', 'Yema completo: los 3 niveles y todas sus lecciones'],
   array['Diploma Yema de Huertero', 'Club de socios: grupo privado con profesores y otros huerteros', '20% menos en clases en vivo', 'Acceso anticipado a lo nuevo']),
  ('admin', 9, 'Administrador', 'Cuenta del equipo', false, false, 0, 0, null, null, 'todas', null, null, true, true, true, '{}', '{}');

alter table public.gf_planes enable row level security;
create policy gf_planes_lectura on public.gf_planes for select to anon, authenticated using (true);
grant select on public.gf_planes to anon, authenticated;

-- 2. Los nombres de plan en las tablas que ya existen --------------------------
do $$
declare c record;
begin
  for c in
    select conrelid::regclass as tabla, conname
    from pg_constraint
    where contype = 'c'
      and conrelid in ('public.perfiles'::regclass, 'public.gf_subscriptions'::regclass)
      and pg_get_constraintdef(oid) like '%huertero%'
  loop
    execute format('alter table %s drop constraint %I', c.tabla, c.conname);
  end loop;
end $$;

update public.perfiles set plan = 'basico' where plan = 'huertero';
update public.perfiles set plan = 'intermedio' where plan = 'cosecha';
update public.perfiles set plan = 'gratuito' where plan is null;
update public.gf_subscriptions set plan = 'basico' where plan = 'huertero';
update public.gf_subscriptions set plan = 'intermedio' where plan = 'cosecha';
update public.gf_subscription_plans set tier = 'basico' where tier = 'huertero';
update public.gf_subscription_plans set tier = 'intermedio' where tier = 'cosecha';

alter table public.perfiles alter column plan set default 'gratuito';
alter table public.perfiles alter column plan set not null;
alter table public.perfiles add constraint perfiles_plan_fkey
  foreign key (plan) references public.gf_planes (clave) on update cascade on delete restrict;
alter table public.gf_subscriptions add constraint gf_subscriptions_plan_fkey
  foreign key (plan) references public.gf_planes (clave) on update cascade on delete restrict;
alter table public.gf_subscriptions add constraint gf_subscriptions_plan_de_pago
  check (plan not in ('gratuito', 'admin'));
create index if not exists perfiles_plan_idx on public.perfiles (plan);
create index if not exists gf_subscriptions_plan_idx on public.gf_subscriptions (plan);

-- 3. Dificultad de cada especie, en la escala que usa la app --------------------
alter table public.dim_especies add column dificultad text check (dificultad in ('Fácil', 'Moderado', 'Avanzado'));
comment on column public.dim_especies.dificultad is
  'Dificultad de cultivo en la escala de la app. Decide qué especies entran en los planes de «especies fáciles».';
update public.dim_especies e set dificultad = v.dificultad
from (values
  ('Duraznero', 'Fácil'),
  ('Ciruelo', 'Fácil'),
  ('Cerezo', 'Moderado'),
  ('Damasco', 'Moderado'),
  ('Nectarino', 'Fácil'),
  ('Manzano', 'Moderado'),
  ('Peral', 'Moderado'),
  ('Membrillo', 'Fácil'),
  ('Limonero', 'Fácil'),
  ('Naranjo', 'Fácil'),
  ('Mandarino', 'Fácil'),
  ('Pomelo', 'Fácil'),
  ('Nogal', 'Fácil'),
  ('Almendro', 'Moderado'),
  ('Higuera', 'Fácil'),
  ('Granado', 'Fácil'),
  ('Caqui', 'Fácil'),
  ('Vid', 'Moderado'),
  ('Arandano', 'Moderado'),
  ('Olivo', 'Fácil'),
  ('Frutilla', 'Fácil'),
  ('Frambuesa', 'Moderado'),
  ('Mora', 'Fácil'),
  ('Kiwi', 'Moderado'),
  ('Avellano Europeo', 'Moderado'),
  ('Níspero Japonés', 'Fácil'),
  ('Chirimoya', 'Avanzado'),
  ('Lúcuma', 'Moderado'),
  ('Papayo Chileno', 'Moderado'),
  ('Palto', 'Avanzado')
) as v(alias_riego, dificultad)
where e.alias_riego = v.alias_riego;
do $$
begin
  if exists (select 1 from public.dim_especies where dificultad is null) then
    raise exception 'Quedaron especies sin dificultad: %',
      (select string_agg(coalesce(alias_riego, especie_id::text), ', ') from public.dim_especies where dificultad is null);
  end if;
end $$;
alter table public.dim_especies alter column dificultad set not null;

-- 4. Campaña --------------------------------------------------------------------
create table public.gf_campanas (
  campana_id uuid primary key default gen_random_uuid(),
  clave text not null unique check (clave ~ '^[a-z0-9-]+$'),
  nombre text not null,
  activa boolean not null default false,
  desde date,
  hasta date,
  arboles_gratis integer not null check (arboles_gratis > 0),
  especies_todas boolean not null default false,
  yema_completo boolean not null default false,
  descuento_pct smallint not null check (descuento_pct between 0 and 90),
  descuento_meses smallint not null check (descuento_meses between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not activa or desde is not null),
  check (hasta is null or desde is null or hasta >= desde)
);
create unique index gf_campanas_una_activa on public.gf_campanas (activa) where activa;
create trigger gf_campanas_set_updated_at before update on public.gf_campanas
  for each row execute function public.set_updated_at();
comment on table public.gf_campanas is
  'Campañas de lanzamiento. Mientras una está vigente (activa y dentro de sus fechas, hora de Chile), el plan gratuito recibe lo que la campaña indica. Solo puede haber una activa.';
comment on column public.gf_campanas.hasta is 'Último día de la campaña; null = hasta que se apague a mano.';
comment on column public.gf_campanas.arboles_gratis is 'Cupo de árboles del plan gratuito mientras dura.';
comment on column public.gf_campanas.especies_todas is 'Si además abre las 30 especies al plan gratuito.';
comment on column public.gf_campanas.yema_completo is 'Si además abre todo Yema al plan gratuito.';
comment on column public.gf_campanas.descuento_pct is 'Descuento prometido a quien se anote en la lista fundador.';
comment on column public.gf_campanas.descuento_meses is 'Durante cuántos meses de suscripción se respeta ese descuento.';

insert into public.gf_campanas (clave, nombre, activa, arboles_gratis, descuento_pct, descuento_meses)
values ('preview', 'Preview de lanzamiento', false, 3, 15, 12);

alter table public.gf_campanas enable row level security;
create policy gf_campanas_lectura on public.gf_campanas for select to anon, authenticated using (true);
grant select on public.gf_campanas to anon, authenticated;

create view public.v_campana_vigente with (security_invoker = true) as
select c.*
from public.gf_campanas c
where c.activa
  and c.desde <= (now() at time zone 'America/Santiago')::date
  and (c.hasta is null or c.hasta >= (now() at time zone 'America/Santiago')::date);
comment on view public.v_campana_vigente is 'La campaña que rige hoy (hora de Chile), si hay alguna. A lo más una fila.';
grant select on public.v_campana_vigente to anon, authenticated;

-- 5. Qué puede hacer cada persona ------------------------------------------------
create function public.gf_acceso_de(p_user uuid)
returns table (
  plan text,
  limite_arboles integer,
  limite_huertos integer,
  especies text,
  dias_calendario integer,
  logros_libres integer,
  analitica boolean,
  anuncios boolean,
  yema_completo boolean,
  campana_id uuid
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    pl.clave,
    case when pl.clave = 'gratuito' and c.campana_id is not null
         then greatest(pl.limite_arboles, c.arboles_gratis) else pl.limite_arboles end,
    pl.limite_huertos,
    case when pl.clave = 'gratuito' and coalesce(c.especies_todas, false) then 'todas' else pl.especies end,
    pl.dias_calendario,
    pl.logros_libres,
    pl.analitica,
    pl.anuncios,
    pl.yema_completo or (pl.clave = 'gratuito' and coalesce(c.yema_completo, false)),
    case when pl.clave = 'gratuito' then c.campana_id end
  from public.gf_planes pl
  left join public.v_campana_vigente c on true
  where pl.clave = coalesce((select p.plan from public.perfiles p where p.id = p_user), 'gratuito');
$$;
comment on function public.gf_acceso_de(uuid) is
  'Lo que permite el plan de una persona hoy, con la campaña vigente aplicada si está en el plan gratuito. Única definición: la usan los triggers de cupo y la app.';
revoke execute on function public.gf_acceso_de(uuid) from public, anon, authenticated;

create function public.gf_mi_acceso()
returns table (
  plan text, limite_arboles integer, limite_huertos integer, especies text, dias_calendario integer,
  logros_libres integer, analitica boolean, anuncios boolean, yema_completo boolean, campana_id uuid
)
language sql
stable
security definer
set search_path = ''
as $$
  select * from public.gf_acceso_de((select auth.uid()));
$$;
comment on function public.gf_mi_acceso() is 'gf_acceso_de para quien tiene la sesión.';
revoke execute on function public.gf_mi_acceso() from public, anon;
grant execute on function public.gf_mi_acceso() to authenticated;

-- 6. Los cupos los decide gf_acceso_de ------------------------------------------
create or replace function public.verificar_capacidad_huerto()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  acceso record;
  limite integer;
begin
  if tg_op = 'UPDATE' and new.user_id = old.user_id then
    return null;
  end if;

  -- El conteo posterior al bloqueo requiere una instantánea nueva.
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'La validación de cupo requiere READ COMMITTED' using errcode = '0A000';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('gf_capacidad_huerto:' || new.user_id::text, 0));

  -- Sostiene el plan hasta el commit, para que no cambie entre la decisión y la escritura.
  perform 1 from public.perfiles p where p.id = new.user_id for share;
  select * into acceso from public.gf_acceso_de(new.user_id);

  if tg_table_name = 'gf_huertos' then
    limite := acceso.limite_huertos;
    if limite is null then return null; end if;
    perform 1 from public.gf_huertos where user_id = new.user_id offset limite limit 1;
  else
    limite := acceso.limite_arboles;
    if limite is null then return null; end if;
    perform 1 from public.gf_arboles where user_id = new.user_id offset limite limit 1;
  end if;
  if found then
    raise exception 'Cupo del plan alcanzado' using errcode = 'GF001';
  end if;
  return null;
end;
$$;
revoke execute on function public.verificar_capacidad_huerto() from public, anon, authenticated;

-- Especies fuera del plan: solo se frena al agregar o al cambiar la especie.
create function public.verificar_especie_del_plan()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.especie is not distinct from old.especie and new.user_id = old.user_id then
    return null;
  end if;
  if (select a.especies from public.gf_acceso_de(new.user_id) a) = 'faciles'
     and exists (select 1 from public.dim_especies e where e.alias_riego = new.especie and e.dificultad <> 'Fácil') then
    raise exception 'Especie fuera del plan' using errcode = 'GF002';
  end if;
  return null;
end;
$$;
revoke execute on function public.verificar_especie_del_plan() from public, anon, authenticated;
create trigger gf_arboles_verificar_especie
  after insert or update of especie, user_id on public.gf_arboles
  for each row execute function public.verificar_especie_del_plan();

-- 7. Lista fundador ---------------------------------------------------------------
create table public.gf_lista_fundador (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan_interes text not null references public.gf_planes (clave) on update cascade on delete restrict,
  campana_id uuid not null references public.gf_campanas (campana_id) on delete restrict,
  descuento_pct smallint not null,
  descuento_meses smallint not null,
  acepta_aviso boolean not null check (acepta_aviso),
  created_at timestamptz not null default now(),
  check (plan_interes not in ('gratuito', 'admin'))
);
create index gf_lista_fundador_plan_idx on public.gf_lista_fundador (plan_interes);
create index gf_lista_fundador_campana_idx on public.gf_lista_fundador (campana_id);
comment on table public.gf_lista_fundador is
  'Personas que pidieron aviso cuando abran los planes pagados, durante una campaña. Guarda el descuento prometido tal como regía al anotarse, para poder cumplirlo después.';
comment on column public.gf_lista_fundador.acepta_aviso is 'Aceptó que le escribamos por correo cuando abran los pagos.';

create function public.gf_lista_fundador_completar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare c record;
begin
  select * into c from public.v_campana_vigente limit 1;
  if not found then
    raise exception 'No hay una campaña vigente' using errcode = 'GF003';
  end if;
  new.campana_id := c.campana_id;
  new.descuento_pct := c.descuento_pct;
  new.descuento_meses := c.descuento_meses;
  new.created_at := now();
  return new;
end;
$$;
revoke execute on function public.gf_lista_fundador_completar() from public, anon, authenticated;
create trigger gf_lista_fundador_completar before insert on public.gf_lista_fundador
  for each row execute function public.gf_lista_fundador_completar();

alter table public.gf_lista_fundador enable row level security;
create policy gf_lista_fundador_propia on public.gf_lista_fundador
  for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, delete on public.gf_lista_fundador to authenticated;
grant update (plan_interes) on public.gf_lista_fundador to authenticated;

-- 8. Yema: qué módulos son libres ---------------------------------------------------
alter table public.aprende_modulos add column libre boolean not null default false;
comment on column public.aprende_modulos.libre is 'Abierto a todos los planes. El resto de Yema es del plan que tenga yema_completo.';
update public.aprende_modulos set libre = true where modulo_id = 'R-S01';
do $$
begin
  if not exists (select 1 from public.aprende_modulos where libre) then
    raise exception 'No se encontró el módulo R-S01 (semana 1 de Raíz)';
  end if;
end $$;

create or replace view public.v_aprende_lecciones with (security_invoker = true) as
select
  l.leccion_id, l.titulo, l.ilustracion, l.orden as orden_leccion,
  m.modulo_id, m.titulo as modulo, m.tipo, m.semana, m.orden as orden_modulo,
  n.nivel_id, n.nombre as nivel, n.bajada as nivel_bajada, n.orden as orden_nivel,
  (select count(*)::smallint from public.aprende_tarjetas t where t.leccion_id = l.leccion_id) as tarjetas,
  (select count(*)::smallint from public.aprende_preguntas p where p.leccion_id = l.leccion_id) as preguntas,
  coalesce(
    (select array_agg(e.alias_riego order by e.alias_riego)
       from public.aprende_leccion_especie le
       join public.dim_especies e on e.especie_id = le.especie_id
      where le.leccion_id = l.leccion_id),
    '{}'::text[]
  ) as especies,
  m.libre
from public.aprende_lecciones l
join public.aprende_modulos m on m.modulo_id = l.modulo_id
join public.aprende_niveles n on n.nivel_id = m.nivel_id;

commit;
