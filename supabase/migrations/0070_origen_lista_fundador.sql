-- 0070: de dónde vino cada persona de la lista fundador.
-- Sirve para medir el embudo: qué pantalla convence a la gente de anotarse.
alter table public.gf_lista_fundador
  add column origen text not null default 'planes'
    check (origen in ('planes', 'inicio', 'huerto', 'limite_arboles', 'analitica', 'logros', 'yema', 'agenda', 'perfil'));
comment on column public.gf_lista_fundador.origen is
  'Pantalla desde la que la persona se anotó. Se guarda al anotarse y no cambia si después elige otro plan.';
create index gf_lista_fundador_origen_idx on public.gf_lista_fundador (origen);
