-- 0069: el plan Full pasa a 4 huertos y las suscripciones guardan el descuento
-- fundador con que se contrataron.

-- 1. Full: un huerto más que Intermedio ------------------------------------------
update public.gf_planes set limite_huertos = 4 where clave = 'full';

-- 2. Descuento fundador aplicado en la suscripción --------------------------------
-- checkout_amount_clp sigue siendo lo que se cobra; estas columnas dicen cuánto
-- era el precio de lista, qué descuento se aplicó y hasta qué día rige.
alter table public.gf_subscriptions
  add column precio_lista_clp integer check (precio_lista_clp >= 0),
  add column descuento_pct smallint check (descuento_pct between 1 and 90),
  add column descuento_hasta date,
  add constraint gf_subscriptions_descuento_completo
    check ((descuento_pct is null) = (descuento_hasta is null) and (descuento_pct is null or precio_lista_clp is not null));
comment on column public.gf_subscriptions.precio_lista_clp is 'Precio del plan sin descuento al contratar.';
comment on column public.gf_subscriptions.descuento_pct is 'Descuento fundador aplicado al cobro; null si se contrató a precio de lista.';
comment on column public.gf_subscriptions.descuento_hasta is 'Último día del descuento. Después corresponde cobrar precio_lista_clp.';
create index gf_subscriptions_descuento_hasta_idx on public.gf_subscriptions (descuento_hasta) where descuento_hasta is not null;
