#!/usr/bin/env node
/**
 * Auditoría de coherencia de la viabilidad por zona (solo lectura).
 *
 * La app decide qué se puede plantar con `lib/agronomy/viabilidad.ts`. Ese
 * veredicto tiene que cuadrar con el resto de los datos que la propia app
 * muestra, o el usuario ve contradicciones (una ficha que dice "muy sensible a
 * heladas" y una zona con -5 °C marcada como apta). Este script cruza:
 *
 *  1. Código vs. espejo en la base (`fact_viabilidad_zona`).
 *  2. Código vs. `especies_bc.zonas_recomendadas` (texto del Excel por especie).
 *  3. Código vs. clima de la zona (`fact_clima_zona`): mínima absoluta contra
 *     la temperatura que daña a la especie, y horas de frío contra lo que pide.
 *  4. Zona de cada comuna: `lib/agronomy/comunas.ts` vs. `dim_comunas`.
 *
 * Uso: node scripts/auditar_coherencia_viabilidad.mjs [--json salida.json]
 * Lee NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY de .env.local.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .map((l) => /^([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/.exec(l))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
);
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const { VIABILIDAD } = await import("../lib/agronomy/viabilidad.ts");
const { COMUNAS } = await import("../lib/agronomy/comunas.ts");

async function tabla(nombre, columnas) {
  const { data, error } = await sb.from(nombre).select(columnas).limit(5000);
  if (error) throw new Error(`${nombre}: ${error.message}`);
  return data;
}

const norm = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
const VEREDICTO = { si: "si", riesgo: "riesgo", no: "no" };
const deBase = (v) => VEREDICTO[norm(v)] ?? null;

const [especiesBc, dimEsp, clima, dimComunas, factViab] = await Promise.all([
  tabla("especies_bc", "especie_id, zonas_recomendadas, horas_frio, temp_minima, t_limite_ficha"),
  tabla("dim_especies", "especie_id, especie, alias_riego"),
  tabla("fact_clima_zona", "zona_agro_id, t_min_absoluta_c, horas_frio_min, horas_frio_max, heladas_dias_max"),
  tabla("dim_comunas", "comuna, zona_agro_id, heladas"),
  tabla("fact_viabilidad_zona", "clave, especie_id, zona_agro_id, viabilidad"),
]);

// dbKey del código ("Palto", "Avellano Europeo") -> especie_id de la base.
const idDe = new Map();
for (const d of dimEsp) {
  for (const n of [d.especie_id, d.especie, d.alias_riego]) if (n) idDe.set(norm(n), d.especie_id);
}
const especieId = (dbKey) => idDe.get(norm(dbKey)) ?? idDe.get(norm(dbKey.split(" ")[0])) ?? null;

/** "3,4,5,9,11 SÍ (1,2,6 RIESGO; resto NO)" -> Map zona -> veredicto. */
function parseZonas(texto) {
  const t = norm(texto);
  const res = new Map();
  const lista = (s) => (s.match(/\d+(\s*-\s*\d+)?/g) ?? []).flatMap((x) => {
    const [a, b] = x.split("-").map((n) => Number(n.trim()));
    return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a];
  });
  // Cada tramo "<números> <veredicto>".
  for (const m of t.matchAll(/([\d,\s\-y]+?)\s*(si|riesgo|no)\b/g)) {
    for (const z of lista(m[1])) if (!res.has(z)) res.set(z, m[2]);
  }
  const resto = /resto\s*(si|riesgo|no)/.exec(t)?.[1] ?? null;
  return { res, resto };
}

/** Primer número negativo o positivo con °C: temperatura que daña o mata. */
function tempDanio(texto) {
  const nums = [...String(texto ?? "").matchAll(/(-?\d+(?:[.,]\d+)?)\s*°?\s*c/gi)].map((m) =>
    Number(m[1].replace(",", ".")),
  );
  return nums.length ? Math.min(...nums) : null;
}
function horasFrioMin(texto) {
  const t = norm(texto);
  if (/no requiere|bajo\/no|no relevante|0\b/.test(t) && !/\d{2,}/.test(t)) return 0;
  const n = t.match(/\d+/);
  return n ? Number(n[0]) : null;
}

const hallazgos = [];
const add = (tipo, detalle) => hallazgos.push({ tipo, ...detalle });

const bcPorId = new Map(especiesBc.map((e) => [e.especie_id, e]));
const climaPorZona = new Map(clima.map((c) => [c.zona_agro_id, c]));
const factPorClave = new Map(factViab.map((f) => [`${f.especie_id}|${f.zona_agro_id}`, deBase(f.viabilidad)]));

for (const [dbKey, zonas] of Object.entries(VIABILIDAD)) {
  const id = especieId(dbKey);
  if (!id) {
    add("sin_especie_en_base", { dbKey });
    continue;
  }
  const bc = bcPorId.get(id);
  const textoZonas = bc ? parseZonas(bc.zonas_recomendadas) : null;
  const danio = bc ? tempDanio(bc.temp_minima ?? bc.t_limite_ficha) : null;
  const hfMin = bc ? horasFrioMin(bc.horas_frio) : null;

  for (const [zStr, entrada] of Object.entries(zonas)) {
    const z = Number(zStr);
    const codigo = entrada.v;

    const espejo = factPorClave.get(`${id}|${z}`);
    if (espejo && espejo !== codigo) add("codigo_vs_base", { dbKey, zona: z, codigo, base: espejo });

    if (textoZonas) {
      const excel = textoZonas.res.get(z) ?? textoZonas.resto;
      if (excel && excel !== codigo) add("codigo_vs_texto_excel", { dbKey, zona: z, codigo, excel, razon: entrada.razon });
    }

    const c = climaPorZona.get(z);
    if (c && codigo === "si") {
      const tmin = c.t_min_absoluta_c == null ? null : Number(c.t_min_absoluta_c);
      if (danio != null && tmin != null && tmin <= danio) {
        add("apta_con_heladas_letales", { dbKey, zona: z, tMinAbsZona: tmin, danioEspecie: danio, razon: entrada.razon });
      }
      const hfZona = c.horas_frio_max == null ? null : Number(c.horas_frio_max);
      if (hfMin && hfZona != null && hfZona < hfMin) {
        add("apta_sin_horas_frio", { dbKey, zona: z, hfZonaMax: hfZona, hfEspecie: hfMin, razon: entrada.razon });
      }
    }
  }
}

const zonaBase = new Map(dimComunas.map((c) => [norm(c.comuna), c.zona_agro_id]));
for (const c of COMUNAS) {
  const zb = zonaBase.get(norm(c.comuna));
  if (zb == null) add("comuna_sin_base", { comuna: c.comuna });
  else if (Number(zb) !== c.zonaId) add("comuna_zona_distinta", { comuna: c.comuna, codigo: c.zonaId, base: zb });
}

const porTipo = {};
for (const h of hallazgos) porTipo[h.tipo] = (porTipo[h.tipo] ?? 0) + 1;
console.log("Resumen:", porTipo);
for (const h of hallazgos) console.log(JSON.stringify(h));
const i = process.argv.indexOf("--json");
if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify({ porTipo, hallazgos }, null, 2));
