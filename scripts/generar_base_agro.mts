/**
 * Genera lib/agronomy/base.generado.ts desde la base (viabilidad y comunas).
 *
 *   npx tsx scripts/generar_base_agro.mts              escribe el archivo
 *   npx tsx scripts/generar_base_agro.mts --comprobar  falla si difiere de la base
 *
 * Lee con la llave pública (NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY), del entorno
 * o de .env.local. La copia generada es solo el respaldo para cuando la base no
 * responde: la app lee la base en runtime.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { leerBaseAgro } from "../lib/agronomy/base-lectura";
import { firmaDe, FIRMA_GENERADA } from "../lib/agronomy/base";
import type { DatosBase } from "../lib/agronomy/base-tipos";

const ARCHIVO = "lib/agronomy/base.generado.ts";

function entorno(nombre: string): string {
  if (process.env[nombre]) return process.env[nombre]!.trim().replace(/^["']|["']$/g, "");
  if (existsSync(".env.local")) {
    const m = new RegExp(`^${nombre}\s*=\s*"?([^"\r\n]*)"?`, "m").exec(readFileSync(".env.local", "utf8"));
    if (m) return m[1].trim();
  }
  throw new Error(`Falta ${nombre}`);
}

export function escribirGenerado(d: DatosBase): string {
  const lit = (v: unknown) => JSON.stringify(v);
  const especies = Object.entries(d.viabilidad)
    .map(([k, zonas]) => `    ${lit(k)}: {\n${Object.entries(zonas).map(([z, e]) => `      ${z}: ${lit(e)},`).join("\n")}\n    },`)
    .join("\n");
  const comunas = d.comunas.map((c) => `    ${lit(c)},`).join("\n");
  return `// Generado por scripts/generar_base_agro.mts desde la base. No editar a mano:
// se cambia la base y se vuelve a generar. Es solo el respaldo para cuando la
// base no responde; la app lee la base en runtime (ver base.ts).
import type { DatosBase } from "./base-tipos";

export const BASE_GENERADA: DatosBase = {
  viabilidad: {
${especies}
  },
  comunas: [
${comunas}
  ],
};
`;
}

const sb = createClient(entorno("NEXT_PUBLIC_SUPABASE_URL"), entorno("NEXT_PUBLIC_SUPABASE_ANON_KEY"));
const datos = await leerBaseAgro(sb);
const firma = firmaDe(datos);
if (process.argv.includes("--comprobar")) {
  if (firma !== FIRMA_GENERADA) {
    console.error(`${ARCHIVO} no coincide con la base (${FIRMA_GENERADA} vs ${firma}). Regenera con: npx tsx scripts/generar_base_agro.mts`);
    process.exit(1);
  }
  console.log(`${ARCHIVO} coincide con la base (${firma}).`);
} else {
  writeFileSync(ARCHIVO, escribirGenerado(datos));
  console.log(`${ARCHIVO}: ${Object.keys(datos.viabilidad).length} especies, ${datos.comunas.length} comunas, firma ${firma}`);
}
