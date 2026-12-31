/**
 * Qué tiene plantado el usuario y dónde, para armar la agenda.
 *
 * La única fuente son los árboles del mapa (`gf_arboles`). Se agrupan por
 * huerto y especie porque la recomendación depende del lugar: el mismo
 * duraznero está en otra etapa y pide otra agua en Ovalle que en Osorno.
 *
 * Módulo puro (sin Supabase): lo prueba `tests/sugerencias-agenda.test.ts`.
 */

export type ArbolPlantado = {
  especie: string;
  cantidad: number;
  huertoId: string | null;
  edadN?: number | null;
  copaM?: number | null;
  metodoRiego?: "balde" | "manguera" | "goteo" | null;
  caudalLH?: number | null;
};

export type GrupoPlantado = {
  especie: string;
  huertoId: string | null;
  /** Nombre del huerto; null para árboles sin huerto asignado. */
  huerto: string | null;
  arboles: ArbolPlantado[];
  total: number;
};

export function gruposPlantados(
  arboles: ArbolPlantado[],
  huertos: { id: string; nombre: string }[],
): GrupoPlantado[] {
  const nombreHuerto = new Map(huertos.map((h) => [h.id, h.nombre]));
  const grupos = new Map<string, GrupoPlantado>();
  for (const a of arboles) {
    const huertoId = a.huertoId && nombreHuerto.has(a.huertoId) ? a.huertoId : null;
    const clave = `${huertoId ?? ""}|${a.especie}`;
    const g = grupos.get(clave) ?? {
      especie: a.especie,
      huertoId,
      huerto: huertoId ? nombreHuerto.get(huertoId)! : null,
      arboles: [],
      total: 0,
    };
    g.arboles.push(a);
    g.total += a.cantidad;
    grupos.set(clave, g);
  }
  return [...grupos.values()];
}

/** «3 árboles · Casa». */
export function dondeEsta(g: Pick<GrupoPlantado, "total" | "huerto">): string {
  const cuantos = `${g.total} ${g.total === 1 ? "árbol" : "árboles"}`;
  return g.huerto ? `${cuantos} · ${g.huerto}` : cuantos;
}

/**
 * Identifica una sugerencia entre las tareas ya agendadas (`gf_tareas.origen_id`).
 * Sin huerto conserva el formato anterior (`especie-tipo`), para reconocer
 * las que se agendaron antes de separar por huerto.
 */
export function origenDe(g: Pick<GrupoPlantado, "especie" | "huertoId">, tipo: string): string {
  return g.huertoId ? `${g.especie}-${tipo}@${g.huertoId}` : `${g.especie}-${tipo}`;
}

export type RiegoArbol = { litros: number; cadaDias: number; baldes: number; horasGoteo: number | null };

/** El mismo cálculo en números, para quien lo dibuja en vez de escribirlo (la app). */
export type ResumenRiego = { litrosMin: number; litrosMax: number; diasMin: number; diasMax: number };

export function resumenRiego(riegos: RiegoArbol[]): ResumenRiego | null {
  if (riegos.length === 0) return null;
  const litros = riegos.map((r) => r.litros);
  const dias = riegos.map((r) => r.cadaDias);
  return {
    litrosMin: Math.min(...litros),
    litrosMax: Math.max(...litros),
    diasMin: Math.min(...dias),
    diasMax: Math.max(...dias),
  };
}

const num = (n: number) => String(n).replace(".", ",");

/**
 * Frase de riego de un grupo de árboles, a partir del cálculo de cada uno.
 */
export function fraseRiego(
  riegos: RiegoArbol[],
  opciones: { metodo?: "balde" | "manguera" | "goteo" | null },
): string | null {
  if (riegos.length === 0) return null;
  const litros = riegos.map((r) => r.litros);
  const dias = riegos.map((r) => r.cadaDias);
  const [lMin, lMax] = [Math.min(...litros), Math.max(...litros)];
  const [dMin, dMax] = [Math.min(...dias), Math.max(...dias)];
  if (lMax === 0) return null;

  const cuanto = lMin === lMax ? `${lMin} litros por árbol` : `Entre ${lMin} y ${lMax} litros por árbol`;
  const cada = dMin === dMax ? `cada ${dMin} ${dMin === 1 ? "día" : "días"}` : `cada ${dMin} a ${dMax} días`;
  let frase = `${cuanto}, ${cada}`;

  const uno = riegos.length === 1 || (lMin === lMax && dMin === dMax) ? riegos[0] : null;
  if (uno && opciones.metodo === "goteo" && uno.horasGoteo) {
    frase += ` (unas ${num(uno.horasGoteo)} h de goteo)`;
  } else if (uno && opciones.metodo === "balde" && uno.baldes >= 0.5) {
    frase += ` (unos ${num(uno.baldes)} baldes de 10 L)`;
  }
  return `${frase}.`;
}
