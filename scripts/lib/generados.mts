// Escritura de las copias de respaldo generadas desde la base.
import type { DatosBase } from "../../lib/agronomy/base-tipos";
import type { DatosContenido } from "../../lib/agronomy/contenido-tipos";

const lit = (v: unknown) => JSON.stringify(v);

const CABECERA = `// Generado por scripts/generar_base_agro.mts desde la base. No editar a mano:
// se cambia la base y se vuelve a generar. Es solo el respaldo para cuando la
// base no responde; la app lee la base en runtime.`;

export function textoBase(d: DatosBase): string {
  const especies = Object.entries(d.viabilidad)
    .map(([k, zonas]) => `    ${lit(k)}: {\n${Object.entries(zonas).map(([z, e]) => `      ${z}: ${lit(e)},`).join("\n")}\n    },`)
    .join("\n");
  return `${CABECERA}
import type { DatosBase } from "./base-tipos";

export const BASE_GENERADA: DatosBase = {
  viabilidad: {
${especies}
  },
  comunas: [
${d.comunas.map((c) => `    ${lit(c)},`).join("\n")}
  ],
  regiones: [
${d.regiones.map((r) => `    ${lit(r)},`).join("\n")}
  ],
};
`;
}

export function textoContenido(d: DatosContenido): string {
  const cuerpo = Object.entries(d)
    .map(([k, c]) => `  ${lit(k)}: ${JSON.stringify(c, null, 2).replace(/\n/g, "\n  ")},`)
    .join("\n");
  return `${CABECERA}
import type { DatosContenido } from "./contenido-tipos";

export const CONTENIDO_GENERADO: DatosContenido = {
${cuerpo}
};
`;
}

export function textoEspecies(d: import("../../lib/agronomy/especies-lectura").EspecieGenerada[]): string {
  return `${CABECERA}
//
// Catálogo de especies (dim_especies, especies_bc, especies_ficha_bd20).
// especies.ts lo mezcla con el contenido editorial (especies.editorial.ts).
export type { EspecieGenerada } from "./especies-lectura";
import type { EspecieGenerada } from "./especies-lectura";

export const ESPECIES_GENERADAS: EspecieGenerada[] = [
${d.map((e) => `  ${JSON.stringify(e)},`).join("\n")}
];
`;
}
