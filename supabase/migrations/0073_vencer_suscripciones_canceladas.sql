-- 0073: al cancelar una suscripción el plan sigue hasta el fin del período ya
-- pagado (gf_subscriptions.cancel_at). Esta función baja al plan Gratis a quien
-- ya pasó esa fecha y no tiene otra suscripción vigente. Corre cada hora.

begin;

create or replace function public.gf_vencer_suscripciones()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  update public.perfiles p
     set plan = 'gratuito'
   where p.plan in ('basico', 'intermedio', 'full')
     and p.subscription_status = 'canceled'
     and not exists (
       select 1 from public.gf_subscriptions s
        where s.user_id = p.id
          and (s.status = 'active' or (s.status = 'canceled' and s.cancel_at > now()))
     );
  get diagnostics n = row_count;
  return n;
end;
$$;
comment on function public.gf_vencer_suscripciones() is
  'Baja al plan Gratis a quien canceló y ya pasó el fin de su período pagado. La llama pg_cron cada hora.';
revoke execute on function public.gf_vencer_suscripciones() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'vencer-suscripciones';
select cron.schedule('vencer-suscripciones', '17 * * * *', $cron$ select public.gf_vencer_suscripciones(); $cron$);

commit;
