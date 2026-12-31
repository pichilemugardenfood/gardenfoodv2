import type { CuidadosMovil, FichaMovil } from "@contrato";
import { NOMBRES_DE_MES } from "./fechas";

export type Tamano = "chico" | "mediano" | "grande";

/** Los tamaños con que la guía de abonos calcula las dosis. No son los del riego. */
export const TAMANOS_ABONO: { id: Tamano; nombre: string; anos: string }[] = [
  { id: "chico", nombre: "Chico", anos: "1 o 2 años" },
  { id: "mediano", nombre: "Mediano", anos: "3 o 4 años" },
  { id: "grande", nombre: "Grande", anos: "5 años o más" },
];

/**
 * El tamaño para abonar según el del árbol. «Chico» de riego va de 2 a 3 años y
 * cae entre dos de la guía: se parte por el menor, porque pasarse de abono
 * quema las raíces y quedarse corto no.
 */
export const tamanoParaAbonar = (edadN: number | null): Tamano => (edadN === null || edadN >= 4 ? "grande" : edadN === 3 ? "mediano" : "chico");

/** «julio y agosto», «octubre a diciembre», «marzo y septiembre a noviembre». `meses`: de 1 a 12. */
export function mesesEnPalabras(meses: number[]): string {
  const hay = new Set(meses);
  if (hay.size === 0) return "";
  if (hay.size === 12) return "todo el año";
  const tramos = [...hay]
    .filter((m) => !hay.has(((m + 10) % 12) + 1))
    .map((desde) => {
      let hasta = desde;
      while (hay.has((hasta % 12) + 1)) hasta = (hasta % 12) + 1;
      const [a, b] = [NOMBRES_DE_MES[desde - 1], NOMBRES_DE_MES[hasta - 1]];
      return desde === hasta ? a : (desde % 12) + 1 === hasta ? `${a} y ${b}` : `${a} a ${b}`;
    });
  return tramos.length > 1 ? `${tramos.slice(0, -1).join(", ")} y ${tramos.at(-1)}` : tramos[0];
}

export const capital = (s: string) => s.charAt(0).toLocaleUpperCase("es-CL") + s.slice(1);

/** El calendario dice «Ninguna» o «Nada»; suelto no se entiende. */
export const oNada = (s: string) => (/^(ningun[ao]?|nada|no|-|—)?\.?$/i.test(s.trim()) ? "Nada este mes" : s);

/** «0,5 tazas de té» → «media taza de té»; «1,5 cucharadas soperas» → «1 cucharada sopera y media». */
export function medidaEnSimple(medida: string): string {
  const m = /^(\d+),5 (cucharada|taza)s( sopera)?s?( de té)?$/.exec(medida);
  if (!m) return medida;
  const [, n, cosa, sopera = "", deTe = ""] = m;
  if (n === "0") return `media ${cosa}${sopera}${deTe}`;
  const s = n === "1" ? "" : "s";
  return `${n} ${cosa}${s}${sopera && sopera + s}${deTe} y media`;
}

const TITULOS: Record<string, string> = {
  "Requerimiento hídrico": "Cuánta agua pide",
  "Suelo": "La tierra que le gusta",
  "Agua": "Cuánta agua pide",
  "Sol": "Cuánto sol quiere",
  "Da fruta en": "Cuánto demora en dar fruta",
  "Exposición solar": "Cuánto sol quiere",
  "Época de plantación": "Cuándo se planta",
  "Distancia de plantación": "Espacio entre árboles",
  "Nivel de mantenimiento": "Cuánto trabajo da",
  "Tiempo hasta producción": "Cuánto demora en dar fruta",
  "Vida productiva": "Cuántos años da fruta",
  "Compatibilidad en patio": "¿Sirve para un patio?",
  "Compatibilidad en maceta": "¿Sirve en maceta?",
  "Horas de frío necesarias": "Frío que necesita en invierno",
  "Temperatura mínima": "Frío que aguanta",
  "Temperatura máxima": "Calor que aguanta",
  "Variedades recomendadas": "Variedades que recomendamos",
  "Tamaño adulto": "Cuánto crece",
  "Observaciones": "Ten en cuenta",
  "Cuándo": "Cuándo se cosecha",
  "Cómo saber": "Cómo saber si está lista",
  "Técnica": "Cómo se saca",
  "Postcosecha": "Cómo se guarda",
  "Rendimiento esperado": "Cuánta fruta da",
};

/** Los títulos de la ficha, como preguntaría cualquiera. El que falte se muestra como viene. */
export const tituloSimple = (nombre: string) => TITULOS[nombre] ?? nombre;

/** El momento de abonar que toca en un mes, o el próximo que viene. */
export function momentoDelMes<T extends { meses: number[] }>(momentos: T[], mes: number): { momento: T; ahora: boolean } | null {
  for (let i = 0; i < 12; i++) {
    const momento = momentos.find((m) => m.meses.includes(((mes - 1 + i) % 12) + 1));
    if (momento) return { momento, ahora: i === 0 };
  }
  return null;
}

/** Los litros de cada mes para un tamaño; si no viene, los de un árbol grande. */
export const riegoDe = (r: NonNullable<CuidadosMovil["riego"]>, edadN: number) => (r.porEdad.find((p) => p.edadN === edadN) ?? r.porEdad[r.porEdad.length - 1]).meses;

/** Por qué no se abre la ficha, dicho sin nombres de planes que no conoce. */
export function porQueCerrada(f: Pick<FichaMovil, "especieNombre" | "cerrada" | "dificultad">): string {
  if (f.cerrada === "dificultad") return `${f.especieNombre} es más difícil de cuidar. Tu plan trae los árboles fáciles.`;
  return "Ya elegiste todos los tipos de árbol de tu plan. La ficha completa es de los que elegiste.";
}
