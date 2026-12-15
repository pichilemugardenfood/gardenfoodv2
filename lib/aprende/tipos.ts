import type { Escena } from "./escenas-reglas";

/**
 * Yema: lecciones cortas para aprender a cuidar frutales.
 *
 * Todo el contenido vive en la base (aprende_*) y se lee de ahí; estos son los
 * formatos con que la app lo usa.
 */

export type NivelId = "raiz" | "caduca" | "perenne";

/** Una lección en el índice: lo justo para listarla. */
export interface LeccionResumen {
  id: string;
  titulo: string;
  ilustracion: Escena;
  tarjetas: number;
  preguntas: number;
  /** Especies del catálogo que trata (dbKey = dim_especies.alias_riego). */
  especies: string[];
}

export interface Modulo {
  id: string;
  titulo: string;
  tipo: "semana" | "profundizar";
  /** Número de semana; null en «Para profundizar». */
  semana: number | null;
  /** Abierto a todos los planes; el resto es del plan con Yema completo. */
  libre: boolean;
  lecciones: LeccionResumen[];
}

export interface Nivel {
  id: NivelId;
  nombre: string;
  bajada: string;
  modulos: Modulo[];
}

export type Indice = Nivel[];

export interface Tarjeta {
  n: number;
  parrafos: string[];
  ilustracion: Escena;
}

export interface Pregunta {
  n: number;
  /** Tarjeta que la explica: la pregunta se hace justo después. */
  tarjeta: number;
  pregunta: string;
  opciones: string[];
  /** Índice (desde 0) de la opción correcta. */
  correcta: number;
  porQue: string;
}

export interface Leccion {
  id: string;
  titulo: string;
  mision: string;
  fuente: string;
  ilustracion: Escena;
  tarjetas: Tarjeta[];
  preguntas: Pregunta[];
}

/** Lecciones terminadas por la persona: aciertos al primer intento y semillas. */
export type Progreso = Record<string, { aciertos: number; semillas: number; cuando: string }>;
