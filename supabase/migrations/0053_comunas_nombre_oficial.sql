-- Nombres de comuna oficiales (INE/SUBDERE), los mismos de dim_comunas.
--
-- El catálogo de la app (lib/agronomy/comunas.ts) usaba "Llay-Llay", "Til Til"
-- y "Puerto Natales", y dim_comunas "Llaillay", "Tiltil" y "Natales". La app
-- pasa a los nombres oficiales; esto corrige lo ya guardado con los antiguos.
-- La app además acepta los antiguos como alias (nombreOficialComuna).
begin;

update public.perfiles set comuna = case comuna
    when 'Llay-Llay' then 'Llaillay'
    when 'Til Til' then 'Tiltil'
    when 'Puerto Natales' then 'Natales'
  end
where comuna in ('Llay-Llay', 'Til Til', 'Puerto Natales');

update public.gf_huertos set comuna = case comuna
    when 'Llay-Llay' then 'Llaillay'
    when 'Til Til' then 'Tiltil'
    when 'Puerto Natales' then 'Natales'
  end
where comuna in ('Llay-Llay', 'Til Til', 'Puerto Natales');

commit;
