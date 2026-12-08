#!/usr/bin/env node
/**
 * Auditoría de coherencia de la viabilidad por zona (solo lectura).
 *
 * La app decide qué se puede plantar con la matriz de la base, de la que
 * `lib/agronomy/base.generado.ts` es la copia de respaldo. Ese
 * veredicto tiene que cuadrar con el resto de los datos que la propia app
 * muestra, o el usuario ve contradicciones (una ficha que dice "muy sensible a
 * heladas" y una zona con -5 °C marcada como apta). Este script cruza:
 *
 *  1. Copia de respaldo vs. base (`fact_viabilidad_zona`).
 *  2. (Quitado: `especies_bc.zonas_recomendadas` ya no existe; ese texto se
 *     arma desde la matriz.)
 *  3. Matriz vs. clima de la zona (`fact_clima_zona`): mínima absoluta contra
 *     la temperatura que daña a la especie, y horas de frío contra lo que pide.
 *  4. Zona de cada comuna: copia de respaldo vs. `dim_comunas`.
 *
 * Uso: npx tsx scripts/auditar_coherencia_viabilidad.mjs [--json salida.json]
 * Lee NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY del entorno o de
 * .env.local (las tablas tienen lectura pública).
 *
 * Termina con error (código 1) solo ante incoherencias seguras: copia de
 * respaldo distinta de la base, especie sin fila en la base o comuna con otra
 * zona. Los cruces con el clima son heurísticos (la planta en reposo aguanta
 * más frío que la flor), así que se informan sin hacer fallar el CI.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const archivo = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
const env = Object.fromEntries(
  archivo
    .split(/\r?\n/)
    .map((l) => /^([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/.exec(l))
    .filter(Boolean)
    .map((m) => [m[1], m[2]]),
);
const leer = (k) => (process.env[k] ?? env[k] ?? "").trim().replace(/^["']|["']$/g, "");
if (!leer("NEXT_PUBLIC_SUPABASE_URL") || !leer("NEXT_PUBLIC_SUPABASE_ANON_KEY")) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY");
  process.exit(2);
}
const sb = createClient(leer("NEXT_PUBLIC_SUPABASE_URL"), leer("NEXT_PUBLIC_SUPABASE_ANON_KEY"), {
  auth: { persistSession: false },
});

const { viabilidades, comunasCatalogo } = await import("../lib/agronomy/base.ts");
const VIABILIDAD = viabilidades();
const COMUNAS = comunasCatalogo();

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
  tabla("especies_bc", "especie_id, horas_frio, temp_minima, t_limite_ficha"),
  tabla("dim_especies", "especie_id, especie, alias_riego"),
  tabla("fact_clima_zona", "zona_agro_id, t_min_absoluta_c, horas_frio_min, horas_frio_max, heladas_dias_max"),
  tabla("dim_comunas", "comuna, zona_agro_id"),
  tabla("fact_viabilidad_zona", "clave, especie_id, zona_agro_id, viabilidad"),
]);

// dbKey del código ("Palto", "Avellano Europeo") -> especie_id de la base.
const idDe = new Map();
for (const d of dimEsp) {
  for (const n of [d.especie_id, d.especie, d.alias_riego]) if (n) idDe.set(norm(n), d.especie_id);
}
const especieId = (dbKey) => idDe.get(norm(dbKey)) ?? idDe.get(norm(dbKey.split(" ")[0])) ?? null;

/** "3,4,5,9,11 SÍ (1,2,6 RIESGO; resto NO)" -> Map zona -> veredicto. */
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
  const danio = bc ? tempDanio(bc.temp_minima ?? bc.t_limite_ficha) : null;
  const hfMin = bc ? horasFrioMin(bc.horas_frio) : null;

  for (const [zStr, entrada] of Object.entries(zonas)) {
    const z = Number(zStr);
    const codigo = entrada.v;

    const espejo = factPorClave.get(`${id}|${z}`);
    if (espejo && espejo !== codigo) add("codigo_vs_base", { dbKey, zona: z, codigo, base: espejo });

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

const GRAVES = new Set(["codigo_vs_base", "sin_especie_en_base", "comuna_sin_base", "comuna_zona_distinta"]);
const graves = hallazgos.filter((h) => GRAVES.has(h.tipo));
if (graves.length) {
  console.error(`${graves.length} incoherencias entre la copia de respaldo y la base. Regenera con: npx tsx scripts/generar_base_agro.mts`);
  process.exit(1);
}
console.log("Sin incoherencias graves. Los cruces con el clima son avisos para revisar a mano.");
