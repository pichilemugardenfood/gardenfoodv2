import type { SupabaseClient } from "@supabase/supabase-js";
import { CAMPOS_COSECHA, CAMPOS_DESC, MACROZONAS, type DatosContenido } from "./contenido-tipos";

type Fila = Record<string, unknown>;
const t = (v: unknown) => (v == null ? "" : String(v));
const vacio = (v: unknown) => v == null || String(v).trim() === "" || String(v).trim() === "—";

/**
 * Lee de la base el contenido de las fichas en el formato de la app.
 *
 *  ficha.nc         dim_especies.nombre_cientifico
 *  ficha.gr         especies_bc.grupo_plantacion
 *  ficha.desc       especies_bc / especies_ficha_bd20 (CAMPOS_DESC)
 *  ficha.cos        especies_bc.ficha_* (CAMPOS_COSECHA)
 *  ficha.riego      fact_ficha_riego
 *  ficha.fert       fact_ficha_fertilizacion
 *  ficha.san        fact_sanidad   (solo filas en_ficha)
 *  ficha.poda       fact_poda      (solo filas en_ficha)
 *  ficha.cal        fact_tareas_mes (el nombre del mes, de dim_meses)
 *  fenologia        fact_fenologia (null si no hay fechas: no prospera ahí)
 *  consejos         fact_consejos  (solo filas en_ficha)
 *
 * Lo usan el servidor y el generador de la copia de respaldo, así dan lo
 * mismo. Lanza error si falta algo: mejor la copia que una ficha a medias.
 */
export async function leerContenido(supabase: SupabaseClient): Promise<DatosContenido> {
  const leer = async (tabla: string, columnas: string, filtro?: string) => {
    let q = supabase.from(tabla).select(columnas).range(0, 9999);
    if (filtro) q = q.eq(filtro, true);
    const { data, error } = await q;
    if (error) throw new Error(`contenido: ${tabla}: ${error.message}`);
    return (data ?? []) as unknown as Fila[];
  };
  const [esp, bc, bd20, riego, fert, san, poda, cal, fen, cons, meses] = await Promise.all([
    leer("dim_especies", "especie_id, alias_riego, nombre_cientifico"),
    leer("especies_bc", `especie_id, grupo_plantacion, ${[...CAMPOS_DESC.filter((c) => c[1] === "bc").map((c) => c[2]), ...CAMPOS_COSECHA.map((c) => c[1])].join(", ")}`),
    leer("especies_ficha_bd20", `especie_id, ${CAMPOS_DESC.filter((c) => c[1] === "bd20").map((c) => c[2]).join(", ")}`),
    leer("fact_ficha_riego", "especie_id, n, etapa, meses, frecuencia, volumen, senal_visual, por_que_fisiologico"),
    leer("fact_ficha_fertilizacion", "especie_id, n, mes, etapa, producto, dosis, donde, por_que_fisiologico"),
    leer("fact_sanidad", "especie_id, n, problema, sintomas, epoca, control_organico, control_quimico, prevencion", "en_ficha"),
    leer("fact_poda", "especie_id, n, tipo_poda, cuando, que_cortar, herramienta, por_que, error_frecuente", "en_ficha"),
    leer("fact_tareas_mes", "especie_id, mes_n, etapa, riego, nutricion, sanidad, alerta_tarea"),
    leer("fact_fenologia", "especie_id, macrozona_id, brotacion, floracion, cuaja, cosecha_inicio, cosecha_fin, nota"),
    leer("fact_consejos", "especie_id, n, consejo", "en_ficha"),
    leer("dim_meses", "mes_n, mes"),
  ]);
  const mesDe = new Map(meses.map((m) => [Number(m.mes_n), t(m.mes)]));

  const de = (filas: Fila[], id: string, orden: string) =>
    filas.filter((f) => f.especie_id === id).sort((a, b) => Number(a[orden]) - Number(b[orden]));
  const bcPor = new Map(bc.map((f) => [f.especie_id, f]));
  const bdPor = new Map(bd20.map((f) => [f.especie_id, f]));

  const out: DatosContenido = {};
  const especies = [...esp].sort((a, b) => (t(a.alias_riego) < t(b.alias_riego) ? -1 : 1));
  for (const e of especies) {
    const id = t(e.especie_id);
    const b = bcPor.get(id);
    if (!b) throw new Error(`contenido: ${id} sin fila en especies_bc`);
    const d = bdPor.get(id) ?? {};
    const desc: Record<string, string> = {};
    for (const [campo, origen, col] of CAMPOS_DESC) {
      if (origen === "zonas") desc[campo] = "";
      else {
        const v = (origen === "bc" ? b : d)[col];
        if (v != null) desc[campo] = t(v);
      }
    }
    const cos: Record<string, string> = {};
    for (const [campo, col] of CAMPOS_COSECHA) if (b[col] != null) cos[campo] = t(b[col]);

    const fenologia: DatosContenido[string]["fenologia"] = {};
    for (const [mz, nombre] of MACROZONAS) {
      const f = fen.find((x) => x.especie_id === id && x.macrozona_id === mz);
      fenologia[nombre] = !f || vacio(f.brotacion)
        ? null
        : { brotacion: t(f.brotacion), floracion: t(f.floracion), cuaja: t(f.cuaja), cos_ini: t(f.cosecha_inicio), cos_fin: t(f.cosecha_fin), notas: t(f.nota) };
    }

    out[t(e.alias_riego)] = {
      ficha: {
        nc: t(e.nombre_cientifico),
        gr: t(b.grupo_plantacion),
        desc,
        riego: de(riego, id, "n").map((r) => ({ etapa: t(r.etapa), meses: t(r.meses), freq: t(r.frecuencia), vol: t(r.volumen), senal: t(r.senal_visual), tip: t(r.por_que_fisiologico) })),
        fert: de(fert, id, "n").map((r) => ({ mes: t(r.mes), fase: t(r.etapa), prod: t(r.producto), dosis: t(r.dosis), donde: t(r.donde), porque: t(r.por_que_fisiologico) })),
        san: de(san, id, "n").map((r) => ({ nombre: t(r.problema), sintoma: t(r.sintomas), epoca: t(r.epoca), org: t(r.control_organico), quim: t(r.control_quimico), fisiologia: t(r.prevencion) })),
        poda: de(poda, id, "n").map((r) => ({ tipo: t(r.tipo_poda), cuando: t(r.cuando), que: t(r.que_cortar), herr: t(r.herramienta), porque: t(r.por_que), error: t(r.error_frecuente) })),
        cal: de(cal, id, "mes_n").map((r) => ({ mes: mesDe.get(Number(r.mes_n)) ?? "", etapa: t(r.etapa), riego: t(r.riego), nutr: t(r.nutricion), san: t(r.sanidad), alerta: t(r.alerta_tarea) })),
        cos,
      },
      fenologia,
      consejos: de(cons, id, "n").map((r) => t(r.consejo)),
    };
  }
  return out;
}
