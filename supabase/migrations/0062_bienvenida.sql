-- La bienvenida (recorrido de la app para quien recién entra) se abre sola en
-- Mi huerto hasta que la persona marca «No volver a mostrar». Se guarda en el
-- perfil, no en el navegador, para que tampoco reaparezca en otro dispositivo.
alter table public.perfiles
  add column if not exists bienvenida_oculta_at timestamptz;

comment on column public.perfiles.bienvenida_oculta_at is
  'Cuándo la persona marcó «No volver a mostrar» en la bienvenida; null = se sigue mostrando.';
