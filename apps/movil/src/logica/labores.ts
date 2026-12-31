import type { Labor, SemanaMovil } from "@contrato";

/**
 * Un cambio que hizo la persona. Es dato puro para poder guardarlo en el
 * teléfono y mandarlo cuando vuelva la señal. `tareaId` lo pone el teléfono:
 * si el mismo cambio llega dos veces, la base lo reconoce y no lo duplica.
 */
export type Cambio =
  | { accion: "tomar"; labor: Labor; tareaId: string; fecha: string; hecha: boolean }
  | { accion: "estado"; tareaId: string; hecha: boolean }
  | { accion: "mover"; tareaId: string; fecha: string }
  | { accion: "soltar"; labor: Labor; tareaId: string };

export function aplicarCambio(semana: SemanaMovil, c: Cambio): SemanaMovil {
  const cambiar = (id: string, f: (l: Labor) => Labor) => semana.labores.map((l) => (l.id === id ? f(l) : l));
  switch (c.accion) {
    case "tomar":
      return { ...semana, labores: cambiar(c.labor.id, (l) => ({ ...l, id: c.tareaId, estado: c.hecha ? "hecha" : "pendiente", fecha: c.fecha })) };
    case "estado":
      return { ...semana, labores: cambiar(c.tareaId, (l) => ({ ...l, estado: c.hecha ? "hecha" : "pendiente" })) };
    case "mover":
      return { ...semana, labores: cambiar(c.tareaId, (l) => ({ ...l, estado: "pendiente", fecha: c.fecha })) };
    case "soltar":
      return { ...semana, labores: cambiar(c.tareaId, () => c.labor) };
  }
}

const TIPO: Record<Labor["tipo"], number> = { riego: 0, sanidad: 1, nutricion: 2, personalizada: 3 };

/** 0: ya tocaba · 1: sugerida · 2: agendada para otro día. */
const turno = (l: Labor, hoy: string) => (l.estado === "sugerida" ? 1 : l.fecha && l.fecha <= hoy ? 0 : 2);

/** Por hacer, lo que toca primero arriba. El agua antes que lo demás: no espera. */
export function porHacer(labores: Labor[], hoy: string): Labor[] {
  return labores
    .filter((l) => l.estado !== "hecha")
    .sort((a, b) => turno(a, hoy) - turno(b, hoy) || (a.fecha ?? "").localeCompare(b.fecha ?? "") || TIPO[a.tipo] - TIPO[b.tipo]);
}

export const hechas = (labores: Labor[]) => labores.filter((l) => l.estado === "hecha");

/** Hojas encendidas de la corona: alguna si hay algo hecho, todas solo si está todo. */
export function hojasEncendidas(hechas: number, total: number, hojas: number): number {
  if (total === 0 || hechas === 0) return 0;
  if (hechas >= total) return hojas;
  return Math.min(hojas - 1, Math.max(1, Math.round((hechas / total) * hojas)));
}

export function avancePorTipo(labores: Labor[]) {
  return (["riego", "nutricion", "sanidad", "personalizada"] as const)
    .map((tipo) => {
      const deTipo = labores.filter((l) => l.tipo === tipo);
      return { tipo, total: deTipo.length, quedan: deTipo.filter((l) => l.estado !== "hecha").length };
    })
    .filter((t) => t.total > 0);
}
