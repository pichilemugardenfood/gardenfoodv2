// Escritura de las copias de respaldo generadas desde la base.
import type { DatosBase } from "../../lib/agronomy/base-tipos";
import type { DatosContenido } from "../../lib/agronomy/contenido-tipos";
import type { DatosAptitud } from "../../lib/agronomy/aptitud-comuna-tipos";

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

export function textoAptitud(d: DatosAptitud): string {
  return `${CABECERA}
//
// Veredicto de cada especie en cada comuna (fact_aptitud_comuna): una letra
// por especie (s = sí, r = riesgo, n = no) en el orden de \`especies\`.
import type { DatosAptitud } from "./aptitud-comuna-tipos";

export const APTITUD_GENERADA: DatosAptitud = {
  especies: ${lit(d.especies)},
  comunas: [
${d.comunas.map((c) => `    ${lit(c)},`).join("\n")}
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

export function textoFertilizacion(d: import("../../lib/agronomy/fertilizacion-tipos").DatosFertilizacion): string {
  return `${CABECERA}
//
// Guía de fertilización (fact_fert_programa, fact_fenologia, cat_fert_casero,
// dim_edad_nutricion, dim_macrozonas).
import type { DatosFertilizacion } from "./fertilizacion-tipos";

export const FERTILIZACION_GENERADA: DatosFertilizacion = {
  macrozonas: ${lit(d.macrozonas)},
  factoresEdad: ${lit(d.factoresEdad)},
  fertilizantes: [
${d.fertilizantes.map((f) => `    ${lit(f)},`).join("\n")}
  ],
  especies: {
${Object.entries(d.especies).map(([k, e]) => `    ${lit(k)}: ${lit(e)},`).join("\n")}
  },
};
`;
}
