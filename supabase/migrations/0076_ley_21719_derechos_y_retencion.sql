-- 0076: Ley 21.719. Retención que de verdad corre, historial de consentimientos,
-- registro de solicitudes de derechos y borrado completo del rastro de telemetría.

begin;

-- 1. Purga de telemetría ------------------------------------------------------
-- La 0027 programó este job, pero no existe en el proyecto actual. Además la
-- función quedó ejecutable por anon, y acepta los meses por parámetro: con 0
-- cualquiera podía borrar toda la telemetría.
revoke execute on function public.purga_eventos_telemetria(int, int) from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'purga-telemetria-24m';
select cron.schedule('purga-telemetria-24m', '30 6 * * *', $cron$ select public.purga_eventos_telemetria(); $cron$);

-- 2. Historial de consentimientos ---------------------------------------------
-- gf_user_consents guarda solo la elección vigente de cada dispositivo. Aquí
-- queda una fila por cada elección: es la evidencia de qué se aceptó y cuándo.
create table public.gf_consentimientos_historial (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  device_id text not null,
  consent_string text,
  consent_personalized_ads boolean not null,
  consent_precise_geo boolean not null,
  consent_third_party_sharing boolean not null,
  consent_device_linking boolean not null,
  legitimate_interest_opposed boolean not null,
  consent_timestamp timestamptz not null,
  expires_at timestamptz not null,
  ip_address text,
  user_agent text
);
comment on table public.gf_consentimientos_historial is
  'Una fila por cada elección de privacidad (evidencia). La llena un trigger de gf_user_consents; se borra a los 390 días.';
create index idx_consent_historial_user on public.gf_consentimientos_historial (user_id, consent_timestamp);
create index idx_consent_historial_device on public.gf_consentimientos_historial (device_id) where user_id is null;
create index idx_consent_historial_expira on public.gf_consentimientos_historial (expires_at);

alter table public.gf_consentimientos_historial enable row level security;
revoke all on public.gf_consentimientos_historial from anon, authenticated;
grant select on public.gf_consentimientos_historial to authenticated;
create policy "Titular lee su historial" on public.gf_consentimientos_historial
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Admin lee el historial" on public.gf_consentimientos_historial
  for select to authenticated using (public.is_admin());

create function public.gf_guardar_historial_consentimiento()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.gf_consentimientos_historial (
    user_id, device_id, consent_string, consent_personalized_ads, consent_precise_geo,
    consent_third_party_sharing, consent_device_linking, legitimate_interest_opposed,
    consent_timestamp, expires_at, ip_address, user_agent)
  values (
    new.user_id, new.device_id, new.consent_string, coalesce(new.consent_personalized_ads, false),
    coalesce(new.consent_precise_geo, false), coalesce(new.consent_third_party_sharing, false),
    coalesce(new.consent_device_linking, false), coalesce(new.legitimate_interest_opposed, false),
    new.consent_timestamp, new.expires_at, new.ip_address, new.user_agent);
  return null;
end;
$$;
revoke execute on function public.gf_guardar_historial_consentimiento() from public, anon, authenticated;

create trigger gf_user_consents_historial
  after insert or update on public.gf_user_consents
  for each row execute function public.gf_guardar_historial_consentimiento();

-- Lo que ya está guardado es la primera entrada del historial.
insert into public.gf_consentimientos_historial (
  user_id, device_id, consent_string, consent_personalized_ads, consent_precise_geo,
  consent_third_party_sharing, consent_device_linking, legitimate_interest_opposed,
  consent_timestamp, expires_at, ip_address, user_agent)
select user_id, device_id, consent_string, coalesce(consent_personalized_ads, false),
  coalesce(consent_precise_geo, false), coalesce(consent_third_party_sharing, false),
  coalesce(consent_device_linking, false), coalesce(legitimate_interest_opposed, false),
  consent_timestamp, expires_at, ip_address, user_agent
from public.gf_user_consents;

-- La elección se escribe solo por /api/v1/cmp/consent (service role). Antes la
-- persona podía editar o borrar su fila directo en la base, sin dejar rastro.
drop policy "Users own consents" on public.gf_user_consents;
create policy "Users read own consents" on public.gf_user_consents
  for select to authenticated using ((select auth.uid()) = user_id);

-- 3. Registro de solicitudes de derechos --------------------------------------
create table public.gf_solicitudes_datos (
  id uuid primary key default gen_random_uuid(),
  -- null: llegó por correo, de alguien sin cuenta o que no se pudo asociar.
  user_id uuid references auth.users (id) on delete cascade,
  correo text not null check (length(correo) between 3 and 320),
  tipo text not null check (tipo in ('acceso', 'rectificacion', 'supresion', 'oposicion', 'portabilidad', 'bloqueo')),
  detalle text not null default '' check (length(detalle) <= 2000),
  estado text not null default 'recibida' check (estado in ('recibida', 'en_proceso', 'aceptada', 'rechazada')),
  recibida_at timestamptz not null default now(),
  vence_at timestamptz not null,
  prorrogada_at timestamptz,
  respuesta text check (length(respuesta) <= 4000),
  cerrada_at timestamptz,
  -- Solo bloqueo: cuándo se levantó. Mientras sea null y no esté rechazada, rige.
  levantado_at timestamptz,
  check ((estado in ('aceptada', 'rechazada')) = (cerrada_at is not null)),
  check (cerrada_at is null or length(btrim(coalesce(respuesta, ''))) > 0),
  check (tipo <> 'bloqueo' or prorrogada_at is null),
  check (levantado_at is null or tipo = 'bloqueo')
);
comment on table public.gf_solicitudes_datos is
  'Solicitudes de derechos (Ley 21.719) con plazo: 30 días corridos, prorrogables una vez por otros 30; bloqueo, 2 días hábiles.';
create unique index idx_solicitudes_una_abierta on public.gf_solicitudes_datos (user_id, tipo)
  where estado in ('recibida', 'en_proceso');
create index idx_solicitudes_user on public.gf_solicitudes_datos (user_id);
create index idx_solicitudes_vence on public.gf_solicitudes_datos (vence_at);

alter table public.gf_solicitudes_datos enable row level security;
revoke all on public.gf_solicitudes_datos from anon, authenticated;
grant select on public.gf_solicitudes_datos to authenticated;
create policy "Titular lee sus solicitudes" on public.gf_solicitudes_datos
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Admin lee las solicitudes" on public.gf_solicitudes_datos
  for select to authenticated using (public.is_admin());

-- 4. Purga de consentimientos y solicitudes -----------------------------------
create function public.gf_purgar_privacidad()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  total integer := 0;
  n integer;
begin
  delete from public.gf_user_consents where expires_at < now();
  get diagnostics n = row_count; total := total + n;
  delete from public.gf_consentimientos_historial where expires_at < now();
  get diagnostics n = row_count; total := total + n;
  -- Un bloqueo aceptado sigue rigiendo hasta que se levanta: no se purga antes.
  delete from public.gf_solicitudes_datos
   where greatest(cerrada_at, levantado_at) < now() - interval '24 months'
     and (tipo <> 'bloqueo' or estado = 'rechazada' or levantado_at is not null);
  get diagnostics n = row_count; total := total + n;
  return total;
end;
$$;
comment on function public.gf_purgar_privacidad() is
  'Borra elecciones de privacidad vencidas (390 días) y solicitudes cerradas hace 24 meses. La llama pg_cron a diario.';
revoke execute on function public.gf_purgar_privacidad() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'purga-privacidad';
select cron.schedule('purga-privacidad', '40 6 * * *', $cron$ select public.gf_purgar_privacidad(); $cron$);

-- 5. Borrar el rastro de una cuenta --------------------------------------------
-- El resto de las tablas cae en cascada con auth.users. La telemetría no
-- (on delete set null), y lo que el mismo dispositivo registró antes de entrar
-- a la cuenta no tiene user_id.
create index if not exists idx_events_device_anonimo on public.gf_analytics_events (device_id) where user_id is null;

create function public.gf_borrar_rastro(p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  dispositivos text[];
begin
  select array_agg(d.device_id) into dispositivos
  from (
    select e.device_id from public.gf_analytics_events e where e.user_id = p_user
    union
    select c.device_id from public.gf_user_consents c where c.user_id = p_user
  ) d
  -- Las huellas (16 hex) las comparten equipos iguales de distintas personas.
  where d.device_id !~ '^[0-9a-f]{16}$';

  delete from public.gf_analytics_events where user_id = p_user;
  delete from public.gf_analytics_events where user_id is null and device_id = any (dispositivos);
  delete from public.gf_user_consents where user_id is null and device_id = any (dispositivos);
  delete from public.gf_consentimientos_historial where user_id is null and device_id = any (dispositivos);
end;
$$;
comment on function public.gf_borrar_rastro(uuid) is
  'Borra la telemetría de una cuenta y lo anónimo de sus dispositivos. La llama la eliminación de cuenta, solo con service role.';
revoke execute on function public.gf_borrar_rastro(uuid) from public, anon, authenticated;
grant execute on function public.gf_borrar_rastro(uuid) to service_role;

commit;
