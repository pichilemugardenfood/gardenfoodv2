import type { SupabaseClient } from "@supabase/supabase-js";
import {
  EDAD_NUTRICION_ID,
  type DatosFertilizacion,
  type DetallePrograma,
  type FenologiaFertilizacion,
  type ProgramaFertilizacion,
  type RangoEdad,
} from "./fertilizacion-tipos";

type Fila = Record<string, unknown>;

/** Nutrientes del programa, en el orden en que se muestran, con su prefijo de columna. */
const NUTRIENTES: [string, string][] = [
  ["Calcio", "ca"],
  ["Magnesio", "mg"],
  ["Potasio", "k"],
  ["Fósforo", "p"],
  ["Nitrógeno", "n"],
];

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const txt = (v: unknown) => (v == null ? null : String(v));
const num = (v: unknown) => (v == null ? null : Number(v));

/**
 * Lee de la base la guía de fertilización en el formato de `DatosFertilizacion`.
 *
 * La usan el servidor (base-servidor.ts) y el generador de la copia de
 * respaldo, así dan lo mismo. Orden determinista; lanza error si falta algo.
 */
export async function leerFertilizacion(supabase: SupabaseClient): Promise<DatosFertilizacion> {
  const leer = async (tabla: string, columnas: string) => {
    const { data, error } = await supabase.from(tabla).select(columnas).range(0, 9999);
    if (error) throw new Error(`fertilización: ${tabla}: ${error.message}`);
    if (!data?.length) throw new Error(`fertilización: ${tabla} vacía`);
    return data as unknown as Fila[];
  };
  const [esp, mz, edades, cat, prog, fen] = await Promise.all([
    leer("dim_especies", "especie_id, alias_riego, rendimiento_ref_kg_pl"),
    leer("dim_macrozonas", "macrozona_id, macrozona, orden"),
    leer("dim_edad_nutricion", "edad_nutricion_id, factor_nutricion"),
    leer("cat_fert_casero", "producto, etiqueta, n_pct, p_pct, k_pct, calcio_pct, magnesio_pct, g_por_cucharada, se_reparte, como_pedirlo_y_cuidar"),
    leer("fact_fert_programa", "especie_id, macrozona_id, sistema, periodo_n, periodo, meses, veces, cada_dias, ca_producto, ca_g_cada_vez, ca_veces, ca_g_periodo, mg_producto, mg_g_cada_vez, mg_veces, mg_g_periodo, k_producto, k_g_cada_vez, k_veces, k_g_periodo, p_producto, p_g_cada_vez, p_veces, p_g_periodo, n_producto, n_g_cada_vez, n_veces, n_g_periodo"),
    leer("fact_fenologia", "especie_id, macrozona_id, viable, brotacion, floracion, cosecha, meses_despierta, meses_engorda, meses_recupera, veces_ano_suelo, veces_ano_goteo, nota_fertilizacion"),
  ]);

  const macrozonas = mz
    .map((m) => ({ id: String(m.macrozona_id), nombre: String(m.macrozona), orden: Number(m.orden) }))
    .sort((a, b) => a.orden - b.orden);
  const nombreMz = new Map(macrozonas.map((m) => [m.id, m.nombre]));
  const ordenMz = new Map(macrozonas.map((m) => [m.id, m.orden]));

  const factor = new Map(edades.map((e) => [String(e.edad_nutricion_id), Number(e.factor_nutricion)]));
  const factoresEdad = {} as Record<RangoEdad, number>;
  for (const [rango, id] of Object.entries(EDAD_NUTRICION_ID) as [RangoEdad, string][]) {
    const f = factor.get(id);
    if (f == null) throw new Error(`fertilización: falta el factor de edad ${id}`);
    factoresEdad[rango] = f;
  }

  const fertilizantes = cat
    .map((c) => ({
      producto: String(c.producto),
      etiqueta: txt(c.etiqueta),
      n_pct: num(c.n_pct),
      p_pct: num(c.p_pct),
      k_pct: num(c.k_pct),
      ca_pct: num(c.calcio_pct),
      mg_pct: num(c.magnesio_pct),
      gramos_cucharada: num(c.g_por_cucharada),
      se_reparte: txt(c.se_reparte),
      consejo: txt(c.como_pedirlo_y_cuidar),
    }))
    .sort((a, b) => cmp(a.producto, b.producto));

  const clave = new Map(esp.map((e) => [String(e.especie_id), String(e.alias_riego)]));
  const especies: DatosFertilizacion["especies"] = {};
  const programasPor = new Map<string, ProgramaFertilizacion[]>();
  for (const p of prog) {
    const k = clave.get(String(p.especie_id));
    const region = nombreMz.get(String(p.macrozona_id));
    if (!k || !region) throw new Error(`fertilización: programa sin especie o macrozona ${p.especie_id}/${p.macrozona_id}`);
    const detalle: DetallePrograma[] = NUTRIENTES.filter(
      ([, c]) => p[`${c}_producto`] != null || Number(p[`${c}_g_cada_vez`] ?? 0) !== 0 || Number(p[`${c}_veces`] ?? 0) !== 0,
    ).map(([nutriente, c]) => ({
      nutriente,
      producto: txt(p[`${c}_producto`]),
      gramos_cada_vez: Number(p[`${c}_g_cada_vez`] ?? 0),
      veces: Number(p[`${c}_veces`] ?? 0),
      gramos_periodo: Number(p[`${c}_g_periodo`] ?? 0),
    }));
    const lista = programasPor.get(k) ?? [];
    lista.push({
      especie: k,
      region_guia: region,
      metodo: String(p.sistema).toLowerCase() as "suelo" | "goteo",
      orden: Number(p.periodo_n) - 1,
      momento: String(p.periodo),
      meses: String(p.meses),
      veces: Number(p.veces),
      cada_dias: Number(p.cada_dias),
      detalle,
    });
    programasPor.set(k, lista);
  }

  const fenPor = new Map<string, { orden: number; fila: FenologiaFertilizacion }[]>();
  for (const f of fen) {
    const k = clave.get(String(f.especie_id));
    const region = nombreMz.get(String(f.macrozona_id));
    if (!k || !region) continue;
    const lista = fenPor.get(k) ?? [];
    lista.push({
      orden: ordenMz.get(String(f.macrozona_id)) ?? 99,
      fila: {
        especie: k,
        region_guia: region,
        se_cultiva: f.viable == null ? null : String(f.viable) === "Sí",
        brota: txt(f.brotacion),
        florece: txt(f.floracion),
        cosecha: txt(f.cosecha),
        m_despierta: txt(f.meses_despierta),
        m_engorda: txt(f.meses_engorda),
        m_recupera: txt(f.meses_recupera),
        veces_suelo: num(f.veces_ano_suelo),
        veces_goteo: num(f.veces_ano_goteo),
        nota: txt(f.nota_fertilizacion),
      },
    });
    fenPor.set(k, lista);
  }

  const cosecha = new Map(esp.map((e) => [String(e.alias_riego), num(e.rendimiento_ref_kg_pl)]));
  for (const k of [...programasPor.keys()].sort(cmp)) {
    const ordenRegion = new Map(macrozonas.map((m) => [m.nombre, m.orden]));
    especies[k] = {
      cosecha: cosecha.get(k) ?? null,
      fenologia: (fenPor.get(k) ?? []).sort((a, b) => a.orden - b.orden).map((x) => x.fila),
      programas: programasPor
        .get(k)!
        .sort(
          (a, b) =>
            (ordenRegion.get(a.region_guia) ?? 99) - (ordenRegion.get(b.region_guia) ?? 99) ||
            cmp(a.metodo, b.metodo) ||
            a.orden - b.orden,
        ),
    };
  }

  return { macrozonas: macrozonas.map((m) => [m.id, m.nombre]), factoresEdad, fertilizantes, especies };
}
