-- 0077: alertas por correo. La app corre en varias instancias a la vez, así que
-- la cuenta de fallas y el «ya se avisó» viven en la base.

begin;

create table public.gf_alertas (
  id bigint generated always as identity primary key,
  tipo text not null check (length(tipo) <= 40),
  -- Dónde pasó. Sin datos de personas.
  detalle text not null check (length(detalle) <= 300),
  creada_at timestamptz not null default now(),
  avisada_at timestamptz
);
comment on table public.gf_alertas is
  'Fallas que pueden terminar en un correo de alerta. Solo service role; se conservan 30 días.';
create index idx_alertas_tipo on public.gf_alertas (tipo, creada_at desc);
alter table public.gf_alertas enable row level security;
revoke all on public.gf_alertas from anon, authenticated;

-- Anota una falla. Devuelve una fila solo si hay que avisar ahora: se llegó a
-- p_umbral fallas en p_ventana y no se avisó de este tipo en la última hora.
create function public.gf_anotar_alerta(p_tipo text, p_detalle text, p_umbral int, p_ventana interval)
returns table (alerta_id bigint, total int)
language plpgsql
security definer
set search_path = ''
as $$
declare
  nueva bigint;
  n int;
begin
  perform pg_advisory_xact_lock(hashtextextended('gf_alerta:' || p_tipo, 0));
  delete from public.gf_alertas a where a.creada_at < now() - interval '30 days';

  select count(*) into n from public.gf_alertas a where a.tipo = p_tipo and a.creada_at > now() - p_ventana;
  -- Tope: una ráfaga de intentos no puede llenar la tabla.
  if n >= 200 then return; end if;

  insert into public.gf_alertas (tipo, detalle) values (p_tipo, left(p_detalle, 300)) returning id into nueva;
  n := n + 1;
  if n < p_umbral or exists (
    select 1 from public.gf_alertas a where a.tipo = p_tipo and a.avisada_at > now() - interval '1 hour'
  ) then
    return;
  end if;
  update public.gf_alertas a set avisada_at = now() where a.id = nueva;
  return query select nueva, n;
end;
$$;
revoke execute on function public.gf_anotar_alerta(text, text, int, interval) from public, anon, authenticated;
grant execute on function public.gf_anotar_alerta(text, text, int, interval) to service_role;

commit;
