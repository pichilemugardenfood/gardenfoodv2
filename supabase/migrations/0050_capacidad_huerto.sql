begin;

-- El plan es la fuente de autorización. 0018 lo protege al actualizar;
-- el alta de un perfil desde el cliente solo puede usar los valores iniciales.
create policy perfiles_capacidad_plan_inicial
  on public.perfiles as restrictive for insert to authenticated
  with check (
    plan = 'gratuito'
    and subscription_status = 'inactive'
    and subscription_id is null
    and payment_provider is null
  );

-- Como en lib/payments/plans.ts, el cupo cuenta filas por usuario. Una fila
-- del inventario puede representar varias unidades hasta que se lleve al plano.
create function public.verificar_capacidad_huerto()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  plan_usuario text;
begin
  if tg_op = 'UPDATE' and new.user_id = old.user_id then
    return null;
  end if;

  -- El conteo posterior al bloqueo requiere una instantánea nueva.
  if current_setting('transaction_isolation') <> 'read committed' then
    raise exception 'La validación de cupo requiere READ COMMITTED' using errcode = '0A000';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('gf_capacidad_huerto:' || new.user_id::text, 0));

  select p.plan into plan_usuario
  from public.perfiles p
  where p.id = new.user_id
  for share;

  if plan_usuario in ('huertero', 'cosecha', 'full', 'admin') then
    return null;
  end if;

  if tg_table_name = 'gf_huertos' then
    perform 1 from public.gf_huertos where user_id = new.user_id offset 1 limit 1;
  else
    perform 1 from public.gf_arboles where user_id = new.user_id offset 1 limit 1;
  end if;
  if found then
    raise exception 'Cupo del plan gratuito alcanzado' using errcode = 'GF001';
  end if;
  return null;
end;
$$;

revoke execute on function public.verificar_capacidad_huerto() from public, anon, authenticated;

create trigger gf_huertos_verificar_capacidad
  after insert or update of user_id on public.gf_huertos
  for each row execute function public.verificar_capacidad_huerto();

create trigger gf_arboles_verificar_capacidad
  after insert or update of user_id on public.gf_arboles
  for each row execute function public.verificar_capacidad_huerto();

-- Reemplaza las filas sin posición en una transacción. RLS sigue vigente y
-- los triggers validan el resultado, sin contar las filas recién eliminadas.
create function public.reemplazar_arboles_del_plano(
  p_huerto_id uuid, p_anteriores jsonb, p_nuevos jsonb
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  usuario uuid := auth.uid();
  eliminadas integer;
begin
  if usuario is null then
    raise insufficient_privilege;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('gf_capacidad_huerto:' || usuario::text, 0));

  perform 1 from public.gf_huertos
    where id = p_huerto_id and user_id = usuario
    for key share;
  if not found then
    raise insufficient_privilege;
  end if;

  delete from public.gf_arboles a
  using jsonb_to_recordset(p_anteriores) as previo(id uuid, updated_at timestamptz)
  where a.id = previo.id and a.updated_at = previo.updated_at and a.user_id = usuario
    and (a.huerto_id is null or a.huerto_id = p_huerto_id)
    and (a.huerto_id is null or a.pos_x is null or a.pos_y is null);
  get diagnostics eliminadas = row_count;
  if eliminadas is distinct from jsonb_array_length(p_anteriores) then
    raise exception 'El inventario cambió durante la sincronización' using errcode = '40001';
  end if;

  insert into public.gf_arboles
    (user_id, especie, cantidad, fecha_plantacion, observaciones, huerto_id, pos_x, pos_y)
  select usuario, n.especie, 1, n.fecha_plantacion, n.observaciones, p_huerto_id, n.pos_x, n.pos_y
  from jsonb_to_recordset(p_nuevos) as n(
    especie text, fecha_plantacion date, observaciones text, pos_x numeric, pos_y numeric
  );
end;
$$;

revoke execute on function public.reemplazar_arboles_del_plano(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.reemplazar_arboles_del_plano(uuid, jsonb, jsonb) to authenticated;

commit;
