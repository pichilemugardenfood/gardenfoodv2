-- El perfil lo crea la base, no la app.
--
-- Antes el perfil se creaba solo en /auth/confirm, al canjear el código del
-- enlace de confirmación. Ese canje (PKCE) únicamente funciona en el mismo
-- navegador donde la persona se registró: si abría el enlace en el celular o en
-- el navegador del correo, la cuenta quedaba confirmada en Supabase pero sin
-- perfil, y la app no sabía su comuna (mostraba la zona neutra, Santiago norte).
--
-- Ahora un trigger en auth.users crea el perfil en el mismo momento en que se
-- crea la cuenta, con el nombre y la comuna que vienen en los datos del
-- registro. No depende de ninguna ruta de la app ni del dispositivo.

create or replace function public.crear_perfil_de_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  comuna_valida text;
begin
  -- La comuna tiene que existir en el catálogo (perfiles.comuna es FK y no nula).
  -- El registro envía el nombre oficial; se acepta también sin distinguir
  -- mayúsculas por si llega de otro cliente.
  select c.comuna into comuna_valida
  from public.dim_comunas c
  where c.comuna = new.raw_user_meta_data ->> 'comuna'
     or lower(c.comuna) = lower(new.raw_user_meta_data ->> 'comuna')
  order by (c.comuna = new.raw_user_meta_data ->> 'comuna') desc
  limit 1;

  -- Sin comuna válida no hay perfil posible: la persona la elige en Perfil y
  -- actualizarUbicacion lo crea entonces.
  if comuna_valida is null or new.email is null then
    return new;
  end if;

  insert into public.perfiles (id, email, nombre, comuna)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'nombre', ''),
    comuna_valida
  )
  on conflict (id) do nothing;

  return new;
exception when others then
  -- Un fallo aquí no puede impedir que la cuenta se cree.
  raise warning 'crear_perfil_de_usuario(%): %', new.id, sqlerrm;
  return new;
end;
$$;

revoke all on function public.crear_perfil_de_usuario() from public, anon, authenticated;

drop trigger if exists crear_perfil_al_registrarse on auth.users;
create trigger crear_perfil_al_registrarse
  after insert on auth.users
  for each row execute function public.crear_perfil_de_usuario();

-- Cuentas que ya quedaron sin perfil por el problema de arriba.
insert into public.perfiles (id, email, nombre, comuna)
select u.id, u.email, coalesce(u.raw_user_meta_data ->> 'nombre', ''), c.comuna
from auth.users u
join public.dim_comunas c on c.comuna = u.raw_user_meta_data ->> 'comuna'
where u.email is not null
  and not exists (select 1 from public.perfiles p where p.id = u.id);
