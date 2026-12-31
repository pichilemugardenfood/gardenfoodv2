import { ESPECIES } from "@/lib/agronomy";
import { evaluarEspecieEnZona } from "@/lib/agronomy/aptitud";
import { bloqueoDeEspecie, type CupoEspecies } from "@/lib/planes/logica";
import type { EspecieParaPlantar } from "./contrato";

const VA_PRIMERO = { si: 0, riesgo: 1, null: 1, no: 3 } as const;

/**
 * El catálogo para elegir un árbol: primero las que ya son suyas, luego las que
 * se dan bien ahí, las que piden cuidado y, al final, las que no puede plantar.
 */
export function especiesParaPlantar(comuna: string | null, cupo: CupoEspecies): EspecieParaPlantar[] {
  const orden = (e: EspecieParaPlantar) =>
    e.seDa === "no" ? VA_PRIMERO.no : e.cerrada ? 2 : e.tuya ? -1 : VA_PRIMERO[e.seDa ?? "null"];
  return ESPECIES.map((e): EspecieParaPlantar => {
    const a = evaluarEspecieEnZona(e.dbKey, comuna);
    return {
      especie: e.dbKey,
      especieNombre: e.nombre,
      descripcion: e.descripcion,
      seDa: a.estado,
      razon: a.estado === "si" ? null : a.razon,
      tuya: cupo.elegidas.includes(e.dbKey),
      cerrada: bloqueoDeEspecie(e.dbKey, cupo),
    };
  }).sort((a, b) => orden(a) - orden(b) || a.especieNombre.localeCompare(b.especieNombre, "es-CL"));
}
