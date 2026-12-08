import { fenologiaDe } from "@/lib/agronomy/fenologia";
import { fichaDe } from "@/lib/agronomy/fichas";

/**
 * Tira de 12 meses del "sobre de semillas": en qué meses toca podar, cuándo
 * florece y cuándo se cosecha una especie. Sale de las mismas fuentes que la
 * ficha (su poda y su fenología por macrozona, desde la base), no de datos inventados.
 */

export const MESES_CORTOS = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic",
] as const;

export const INICIALES_MES = ["E", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"] as const;

export type MarcaMes = { poda: boolean; flor: boolean; cosecha: boolean };

const INDICE: Record<string, number> = Object.fromEntries(
  MESES_CORTOS.map((m, i) => [m.toLowerCase(), i]),
);
const PATRON = /(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z]*(?:\s*[-–]\s*(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic))?/gi;

/** Meses (0–11) que menciona un texto tipo "Jun-Jul", "Nov-Ene" o "Sep o Mar". */
export function mesesDeTexto(texto: string | null | undefined): Set<number> {
  const meses = new Set<number>();
  if (!texto) return meses;
  for (const m of texto.matchAll(PATRON)) {
    const a = INDICE[m[1].toLowerCase()];
    const b = m[2] ? INDICE[m[2].toLowerCase()] : a;
    // Rango con vuelta de año (Nov-Ene) incluido.
    for (let i = a; ; i = (i + 1) % 12) {
      meses.add(i);
      if (i === b) break;
    }
  }
  return meses;
}

/** Rango legible de meses consecutivos: [10,11,0] → "Nov–Ene". */
export function rangoLegible(meses: Set<number>): string | null {
  if (meses.size === 0) return null;
  if (meses.size === 12) return "Todo el año";
  // El inicio es el primer mes cuyo anterior no está en el conjunto.
  const inicio = [...meses].find((m) => !meses.has((m + 11) % 12)) ?? [...meses][0];
  let fin = inicio;
  while (meses.has((fin + 1) % 12) && (fin + 1) % 12 !== inicio) fin = (fin + 1) % 12;
  return inicio === fin ? MESES_CORTOS[inicio] : `${MESES_CORTOS[inicio]}–${MESES_CORTOS[fin]}`;
}

const PODA_ANUAL = /producci|mantenci|renovaci|limpieza|sanitaria/i;

export type TiraEspecie = {
  meses: MarcaMes[];
  poda: string | null;
  flor: string | null;
  cosecha: string | null;
};

export function tiraDeEspecie(dbKey: string, macrozona = "Santiago-RM"): TiraEspecie {
  const ficha = fichaDe(dbKey);
  const podas = ficha?.poda ?? [];
  const anuales = podas.filter((p) => PODA_ANUAL.test(p.tipo));
  const fuentePoda = (anuales.length > 0 ? anuales : podas.filter((p) => !/raleo/i.test(p.tipo)))
    .map((p) => p.cuando)
    .join(" ");
  const poda = mesesDeTexto(fuentePoda);

  const porZona = fenologiaDe(dbKey);
  const fen = porZona[macrozona] ?? Object.values(porZona).find(Boolean) ?? null;
  const flor = mesesDeTexto(fen?.floracion);
  const cosecha = fen ? mesesDeTexto(`${fen.cos_ini}-${fen.cos_fin}`) : new Set<number>();

  return {
    meses: MESES_CORTOS.map((_, i) => ({
      poda: poda.has(i),
      flor: flor.has(i),
      cosecha: cosecha.has(i),
    })),
    poda: rangoLegible(poda),
    flor: rangoLegible(flor),
    cosecha: rangoLegible(cosecha),
  };
}
