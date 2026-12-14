/**
 * Genera desde la base las copias de respaldo de la app:
 *   lib/agronomy/base.generado.ts       viabilidad y comunas
 *   lib/agronomy/aptitud-comuna.generado.ts  aptitud de cada especie por comuna
 *   lib/agronomy/contenido.generado.ts  fichas, fenología y consejos
 *   lib/agronomy/especies.generado.ts   catálogo de especies
 *   lib/agronomy/fertilizacion.generado.ts  guía de fertilización
 *
 *   pnpm datos:generar     escribe los archivos
 *   pnpm datos:comprobar   falla si alguno difiere de la base (lo corre el CI)
 *
 * Lee con la llave pública (NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY), del entorno
 * o de .env.local. Las copias son solo el respaldo para cuando la base no
 * responde: la app lee la base en runtime.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { leerBaseAgro } from "../lib/agronomy/base-lectura";
import { leerAptitudComuna } from "../lib/agronomy/aptitud-comuna-lectura";
import { FIRMA_APTITUD_GENERADA, firmaAptitud } from "../lib/agronomy/aptitud-comuna";
import { leerContenido } from "../lib/agronomy/contenido-lectura";
import { firmaDe, FIRMA_GENERADA } from "../lib/agronomy/base";
import { distintasDeLaCopia } from "../lib/agronomy/contenido";
import { leerEspecies } from "../lib/agronomy/especies-lectura";
import { ESPECIES_GENERADAS } from "../lib/agronomy/especies.generado";
import { leerFertilizacion } from "../lib/agronomy/fertilizacion-lectura";
import { FIRMA_FERTILIZACION_GENERADA, firmaFertilizacion } from "../lib/agronomy/fertilizacion";
import { textoAptitud, textoBase, textoContenido, textoEspecies, textoFertilizacion } from "./lib/generados.mjs";

function entorno(nombre: string): string {
  if (process.env[nombre]) return process.env[nombre]!.trim().replace(/^["']|["']$/g, "");
  if (existsSync(".env.local")) {
    const m = new RegExp(`^${nombre}\s*=\s*"?([^"\r\n]*)"?`, "m").exec(readFileSync(".env.local", "utf8"));
    if (m) return m[1].trim();
  }
  throw new Error(`Falta ${nombre}`);
}

const sb = createClient(entorno("NEXT_PUBLIC_SUPABASE_URL"), entorno("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
const [base, aptitud, contenido, especies, fertilizacion] = await Promise.all([
  leerBaseAgro(sb),
  leerAptitudComuna(sb),
  leerContenido(sb),
  leerEspecies(sb),
  leerFertilizacion(sb),
]);

if (process.argv.includes("--comprobar")) {
  const fallas: string[] = [];
  const firma = firmaDe(base);
  if (firma !== FIRMA_GENERADA) fallas.push(`base.generado.ts no coincide con la base (${FIRMA_GENERADA} vs ${firma})`);
  // Sin la tabla (migración 0065 aún sin aplicar en esta base) no hay contra qué comparar.
  if (!aptitud) console.warn("La base aún no tiene la aptitud por comuna (0065): se omite esa comprobación.");
  else if (firmaAptitud(aptitud) !== FIRMA_APTITUD_GENERADA) fallas.push("aptitud-comuna.generado.ts no coincide con la base");
  const distintas = Object.keys(distintasDeLaCopia(contenido));
  if (distintas.length) fallas.push(`contenido.generado.ts no coincide con la base en: ${distintas.join(", ")}`);
  if (JSON.stringify(especies) !== JSON.stringify(ESPECIES_GENERADAS)) fallas.push("especies.generado.ts no coincide con la base");
  if (firmaFertilizacion(fertilizacion) !== FIRMA_FERTILIZACION_GENERADA) fallas.push("fertilizacion.generado.ts no coincide con la base");
  if (fallas.length) {
    for (const f of fallas) console.error(f);
    console.error("Regenera con: pnpm datos:generar");
    process.exit(1);
  }
  console.log(`Las copias coinciden con la base (viabilidad y comunas ${firma}; contenido de ${Object.keys(contenido).length} especies; fertilización de ${Object.keys(fertilizacion.especies).length}).`);
} else {
  writeFileSync("lib/agronomy/base.generado.ts", textoBase(base));
  if (aptitud) writeFileSync("lib/agronomy/aptitud-comuna.generado.ts", textoAptitud(aptitud));
  writeFileSync("lib/agronomy/contenido.generado.ts", textoContenido(contenido));
  writeFileSync("lib/agronomy/especies.generado.ts", textoEspecies(especies));
  writeFileSync("lib/agronomy/fertilizacion.generado.ts", textoFertilizacion(fertilizacion));
  console.log(`base.generado.ts: ${Object.keys(base.viabilidad).length} especies, ${base.comunas.length} comunas`);
  console.log(`contenido.generado.ts: ${Object.keys(contenido).length} especies`);
}
