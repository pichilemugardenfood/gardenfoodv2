import type { SupabaseClient } from "@supabase/supabase-js";

/** Lo que la app toma de la base para el catálogo de especies (especies.ts). */
export interface EspecieGenerada {
  especie_id: string;
  especie: string;
  grupo: string | null;
  dificultad: string | null;
  categoria: string | null;
  clima_ideal: string | null;
}

/** Lee el catálogo de especies, ordenado por especie_id. */
export async function leerEspecies(supabase: SupabaseClient): Promise<EspecieGenerada[]> {
  const [esp, bc, bd] = await Promise.all([
    supabase.from("dim_especies").select("especie_id, especie, grupo"),
    supabase.from("especies_bc").select("especie_id, dificultad, categoria"),
    supabase.from("especies_ficha_bd20").select("especie_id, clima_ideal"),
  ]);
  const error = esp.error ?? bc.error ?? bd.error;
  if (error) throw new Error(`especies: ${error.message}`);
  if (!esp.data?.length) throw new Error("especies: lectura vacía");
  const bcPor = new Map((bc.data ?? []).map((r) => [r.especie_id, r]));
  const bdPor = new Map((bd.data ?? []).map((r) => [r.especie_id, r]));
  const s = (v: unknown) => (v == null ? null : String(v));
  return esp.data
    .map((e) => ({
      especie_id: String(e.especie_id),
      especie: String(e.especie),
      grupo: s(e.grupo),
      dificultad: s(bcPor.get(e.especie_id)?.dificultad),
      categoria: s(bcPor.get(e.especie_id)?.categoria),
      clima_ideal: s(bdPor.get(e.especie_id)?.clima_ideal),
    }))
    .sort((a, b) => (a.especie_id < b.especie_id ? -1 : a.especie_id > b.especie_id ? 1 : 0));
}
