// Las fichas salen de la base (ver contenido-lectura.ts) a través de
// contenido.ts. Ya no se escriben a mano en el código.
import { contenidoDe, contenidoVigente } from "./contenido";
import type { FichaEspecie } from "./contenido-tipos";

export type { CalMes, CosechaFicha, FertMes, FichaEspecie, PodaFicha, RiegoEtapa, SanFicha } from "./contenido-tipos";

export function fichaDe(dbKey: string): FichaEspecie | null {
  return contenidoDe(dbKey)?.ficha ?? null;
}

/** Claves de las especies con ficha. */
export function especiesConFicha(): string[] {
  return Object.keys(contenidoVigente());
}
