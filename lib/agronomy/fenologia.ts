// La fenología por macrozona sale de la base (fact_fenologia) a través de
// contenido.ts. Acá queda solo qué macrozona corresponde a cada zona.
import { contenidoDe } from "./contenido";
import type { FenologiaEntrada } from "./contenido-tipos";

export type { FenologiaEntrada } from "./contenido-tipos";

/** Fenología de una especie por macrozona (nombre corto), o {} si no hay. */
export function fenologiaDe(dbKey: string): Record<string, FenologiaEntrada | null> {
  return contenidoDe(dbKey)?.fenologia ?? {};
}

export const MACROZONA_MAP: Record<number, string> = {
  "1": "Norte",
  "2": "Norte",
  "3": "Norte",
  "4": "Norte",
  "5": "Valparaíso-Aconcagua",
  "6": "Valparaíso-Aconcagua",
  "7": "Santiago-RM",
  "8": "Santiago-RM",
  "9": "Santiago-RM",
  "10": "Centro-Sur",
  "11": "Centro-Sur",
  "12": "Centro-Sur",
  "13": "Centro-Sur",
  "14": "Centro-Sur",
  "15": "Transición",
  "16": "Transición",
  "17": "Transición",
  "18": "Sur",
  "19": "Sur",
  "20": "Sur"
};
