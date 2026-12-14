import type { SupabaseClient } from "@supabase/supabase-js";
import type { Viabilidad } from "./base-tipos";
import { LETRA_DE, VEREDICTO_DE, type ClimaComuna, type DatosAptitud } from "./aptitud-comuna-tipos";

const menor = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Arma `DatosAptitud` con orden fijo, para que la firma no dependa de cómo llegaron las filas. */
export function aptitudDesdeFilas(filas: { comuna: string; especie: string; veredicto: Viabilidad }[]): DatosAptitud {
  const especies = [...new Set(filas.map((f) => f.especie))].sort(menor);
  const pos = new Map(especies.map((e, i) => [e, i]));
  const porComuna = new Map<string, string[]>();
  for (const f of filas) {
    let letras = porComuna.get(f.comuna);
    if (!letras) porComuna.set(f.comuna, (letras = new Array<string>(especies.length).fill("-")));
    letras[pos.get(f.especie)!] = LETRA_DE[f.veredicto];
  }
  const comunas = [...porComuna.entries()].map(([c, l]): [string, string] => [c, l.join("")]).sort((a, b) => menor(a[0], b[0]));
  return { especies, comunas };
}

/** La tabla todavía no existe en esta base (migración 0065 sin aplicar). */
function noExiste(error: { code?: string; message?: string } | null): boolean {
  return !!error && (error.code === "PGRST205" || error.code === "42P01" || /could not find the table|does not exist/i.test(error.message ?? ""));
}

/**
 * Lee la aptitud por comuna. `null` si la base aún no tiene la tabla: la app
 * sigue con su copia. Cualquier otro error se lanza.
 */
export async function leerAptitudComuna(supabase: SupabaseClient): Promise<DatosAptitud | null> {
  const { data, error } = await supabase.from("v_aptitud_comuna_resumen").select("comuna, especies, veredictos").range(0, 999);
  if (noExiste(error)) return null;
  if (error) throw new Error(`aptitud por comuna: ${error.message}`);
  if (!data?.length) throw new Error("aptitud por comuna: lectura vacía");
  const filas: { comuna: string; especie: string; veredicto: Viabilidad }[] = [];
  for (const f of data) {
    const especies = f.especies as string[];
    const letras = String(f.veredictos);
    if (!Array.isArray(especies) || especies.length !== letras.length) throw new Error(`aptitud por comuna: fila inválida ${f.comuna}`);
    especies.forEach((e, i) => {
      const veredicto = VEREDICTO_DE[letras[i]];
      if (!veredicto) throw new Error(`aptitud por comuna: veredicto inválido ${f.comuna}/${e}`);
      filas.push({ comuna: String(f.comuna), especie: e, veredicto });
    });
  }
  return aptitudDesdeFilas(filas);
}

/** Razones de cada especie en una comuna (clave de la app → razón). Vacío si no hay dato. */
export async function leerRazonesDeComuna(supabase: SupabaseClient, comuna: string): Promise<Record<string, string>> {
  const { data, error } = await supabase.from("v_aptitud_comuna").select("especie, razon").eq("comuna", comuna);
  if (noExiste(error)) return {};
  if (error) throw new Error(`razones de ${comuna}: ${error.message}`);
  return Object.fromEntries((data ?? []).map((f) => [String(f.especie), String(f.razon)]));
}

/** Clima de una comuna, o `null` si no hay dato. */
export async function leerClimaDeComuna(supabase: SupabaseClient, comuna: string): Promise<ClimaComuna | null> {
  const { data, error } = await supabase.from("v_clima_comuna").select("*").eq("comuna", comuna).maybeSingle();
  if (noExiste(error)) return null;
  if (error) throw new Error(`clima de ${comuna}: ${error.message}`);
  if (!data) return null;
  return {
    horasFrio: Number(data.horas_frio_may_ago),
    unidadesFrio: Number(data.unidades_frio_utah),
    gradosDia: Number(data.grados_dia_sep_abr),
    tmaxEnero: Number(data.tmax_enero),
    tminJulio: Number(data.tmin_julio),
    heladasAno: Number(data.heladas_dias_ano),
    heladasPrimavera: Number(data.heladas_sep_oct),
    tminTipica: Number(data.tmin_tipica_ano),
    tminPeor10: Number(data.tmin_peor_10_anos),
    diasSobre30: Number(data.dias_sobre_30),
    altitud: Number(data.altitud_m),
    influenciaMar: Number(data.influencia_mar),
    notaPrecision: (data.nota_precision as string | null) ?? null,
  };
}
