// La lógica de las lecciones vive en la web (`lib/aprende/logica.ts`); aquí solo
// se le da la vuelta a lo que llega de la base.
import { leccionesEnOrden } from "@yema/logica";
import type { Indice, Leccion, Modulo, Nivel, NivelId, Progreso } from "@yema/tipos";

/** Una fila de `v_aprende_lecciones`. */
export interface FilaIndice {
  leccion_id: string; titulo: string; ilustracion: string;
  modulo_id: string; modulo: string; tipo: "semana" | "profundizar"; semana: number | null;
  nivel_id: string; nivel: string; nivel_bajada: string;
  tarjetas: number; preguntas: number; especies: string[] | null; libre: boolean | null;
}

/** Filas ya ordenadas por nivel, módulo y lección → niveles con sus módulos y lecciones. */
export function armarIndice(filas: FilaIndice[]): Indice {
  const niveles: Nivel[] = [];
  for (const f of filas) {
    let nivel = niveles.find((n) => n.id === f.nivel_id);
    if (!nivel) niveles.push((nivel = { id: f.nivel_id as NivelId, nombre: f.nivel, bajada: f.nivel_bajada, modulos: [] }));
    let modulo = nivel.modulos.find((m) => m.id === f.modulo_id);
    if (!modulo) nivel.modulos.push((modulo = { id: f.modulo_id, titulo: f.modulo, tipo: f.tipo, semana: f.semana, libre: f.libre ?? true, lecciones: [] }));
    modulo.lecciones.push({ id: f.leccion_id, titulo: f.titulo, ilustracion: f.ilustracion as never, tarjetas: f.tarjetas, preguntas: f.preguntas, especies: f.especies ?? [] });
  }
  return niveles;
}

export interface FilaLeccion { leccion_id: string; titulo: string; mision: string; fuente: string; ilustracion: string }
export interface FilaTarjeta { n: number; parrafos: string[]; ilustracion: string }
export interface FilaPregunta { n: number; tarjeta_n: number; pregunta: string; opciones: string[]; correcta: number; por_que: string }

export function armarLeccion(l: FilaLeccion, tarjetas: FilaTarjeta[], preguntas: FilaPregunta[]): Leccion {
  return {
    id: l.leccion_id, titulo: l.titulo, mision: l.mision, fuente: l.fuente, ilustracion: l.ilustracion as never,
    tarjetas: tarjetas.map((t) => ({ n: t.n, parrafos: t.parrafos, ilustracion: t.ilustracion as never })),
    // En la base la respuesta correcta cuenta desde 1; aquí, desde 0.
    preguntas: preguntas.map((p) => ({ n: p.n, tarjeta: p.tarjeta_n, pregunta: p.pregunta, opciones: p.opciones, correcta: p.correcta - 1, porQue: p.por_que })),
  };
}

/** Lo que da una lección terminada, igual que la columna `semillas` de la base. */
export const semillasPor = (aciertos: number) => 5 + 2 * aciertos;

/** El módulo que se muestra abierto: el de la lección que toca. */
export function moduloDe(indice: Indice, leccionId: string | undefined): Modulo | null {
  return leccionesEnOrden(indice).find((u) => u.leccion.id === leccionId)?.modulo ?? null;
}

export type { Indice, Leccion, Modulo, Nivel, Progreso };
