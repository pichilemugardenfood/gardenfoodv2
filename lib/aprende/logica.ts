import type { Indice, Leccion, LeccionResumen, Modulo, Nivel, Pregunta, Progreso, Tarjeta } from "./tipos";

/** `R1.1` ↔ `r1-1`: el código de la lección, en una forma cómoda para la URL. */
export const slugDeLeccion = (id: string) => id.toLowerCase().replace(/\./g, "-");
export const idDeSlug = (slug: string) => slug.toUpperCase().replace(/-/g, ".");
export const rutaDeLeccion = (id: string) => `/aprende/${slugDeLeccion(id)}`;

export type Paso =
  | { tipo: "inicio" }
  | { tipo: "tarjeta"; tarjeta: Tarjeta }
  | { tipo: "pregunta"; pregunta: Pregunta; indice: number }
  | { tipo: "mision" }
  | { tipo: "resultado" };

/**
 * El recorrido de una lección: portada, cada idea seguida de las preguntas que
 * la ponen a prueba, la misión de campo y el resultado. Una pregunta nunca
 * llega antes que la tarjeta que la explica.
 */
export function pasosDeLeccion(leccion: Pick<Leccion, "tarjetas" | "preguntas">): Paso[] {
  const pasos: Paso[] = [{ tipo: "inicio" }];
  let indice = 0;
  const hechas = new Set<number>();
  for (const tarjeta of leccion.tarjetas) {
    pasos.push({ tipo: "tarjeta", tarjeta });
    for (const pregunta of leccion.preguntas) {
      if (pregunta.tarjeta !== tarjeta.n) continue;
      pasos.push({ tipo: "pregunta", pregunta, indice: indice++ });
      hechas.add(pregunta.n);
    }
  }
  // Una pregunta atada a una tarjeta que no existe va al final, no se pierde.
  for (const pregunta of leccion.preguntas) {
    if (!hechas.has(pregunta.n)) pasos.push({ tipo: "pregunta", pregunta, indice: indice++ });
  }
  pasos.push({ tipo: "mision" }, { tipo: "resultado" });
  return pasos;
}

/** Toques que pide una lección, para la lista: ideas más preguntas. */
export const pasosDe = (l: Pick<LeccionResumen, "tarjetas" | "preguntas">) => l.tarjetas + l.preguntas;

export interface LeccionUbicada {
  leccion: LeccionResumen;
  modulo: Modulo;
  nivel: Nivel;
}

export function leccionesEnOrden(indice: Indice): LeccionUbicada[] {
  return indice.flatMap((nivel) => nivel.modulos.flatMap((modulo) => modulo.lecciones.map((leccion) => ({ leccion, modulo, nivel }))));
}

/**
 * Qué lección toca ahora: la primera sin hacer después de la última que la
 * persona terminó. Quien saltó directo al palto sigue en el palto, no vuelve a
 * la semana 1. Si después no queda ninguna, la primera pendiente desde el
 * inicio; `null` cuando ya las hizo todas.
 */
export function siguienteLeccion(indice: Indice, progreso: Progreso, despuesDe?: string): LeccionUbicada | null {
  const todas = leccionesEnOrden(indice);
  const pendiente = (u: LeccionUbicada) => !progreso[u.leccion.id];
  let desde = despuesDe;
  if (!desde) {
    let ultima = "";
    for (const [id, p] of Object.entries(progreso)) {
      if (p.cuando > ultima) {
        ultima = p.cuando;
        desde = id;
      }
    }
  }
  const i = desde ? todas.findIndex((u) => u.leccion.id === desde) : -1;
  return todas.slice(i + 1).find(pendiente) ?? todas.find(pendiente) ?? null;
}

export function semillasDe(progreso: Progreso): number {
  return Object.values(progreso).reduce((s, p) => s + p.semillas, 0);
}

export function hechasEn(lecciones: LeccionResumen[], progreso: Progreso): number {
  return lecciones.filter((l) => progreso[l.id]).length;
}

/**
 * Lecciones sobre las especies que la persona tiene plantadas, primero las que
 * no ha hecho y en el orden del plan.
 */
export function leccionesDeEspecies(indice: Indice, especies: string[], progreso: Progreso): LeccionUbicada[] {
  if (!especies.length) return [];
  const mias = new Set(especies);
  const calzan = leccionesEnOrden(indice).filter((u) => u.leccion.especies.some((e) => mias.has(e)));
  return [...calzan.filter((u) => !progreso[u.leccion.id]), ...calzan.filter((u) => progreso[u.leccion.id])];
}

/** «Semana 3» o «Para profundizar». */
export const etiquetaModulo = (m: Pick<Modulo, "tipo" | "semana">) => (m.tipo === "semana" ? `Semana ${m.semana}` : "Para profundizar");

/** Un módulo está abierto si es libre o si el plan trae Yema completo. */
export const moduloAbierto = (modulo: Pick<Modulo, "libre">, yemaCompleto: boolean) => yemaCompleto || modulo.libre;

/** El índice solo con lo que el plan deja abrir (niveles sin módulos abiertos se omiten). */
export function indiceAbierto(indice: Indice, yemaCompleto: boolean): Indice {
  if (yemaCompleto) return indice;
  return indice
    .map((n) => ({ ...n, modulos: n.modulos.filter((m) => m.libre) }))
    .filter((n) => n.modulos.length > 0);
}

/** Lecciones que quedan fuera del plan, por nivel (solo los niveles con algo cerrado). */
export function leccionesCerradas(indice: Indice, yemaCompleto: boolean): { nivel: string; lecciones: number }[] {
  if (yemaCompleto) return [];
  return indice
    .map((n) => ({ nivel: n.nombre, lecciones: n.modulos.filter((m) => !m.libre).reduce((s, m) => s + m.lecciones.length, 0) }))
    .filter((x) => x.lecciones > 0);
}

/** Si el plan deja abrir esa lección. Una lección que no está en el índice se trata como cerrada. */
export function leccionAbierta(indice: Indice, leccionId: string, yemaCompleto: boolean): boolean {
  for (const n of indice) for (const m of n.modulos) if (m.lecciones.some((l) => l.id === leccionId)) return moduloAbierto(m, yemaCompleto);
  return false;
}
