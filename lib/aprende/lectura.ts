import "server-only";
import { unstable_cache } from "next/cache";
import { createClient as crearClientePublico } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/server";
import type { Escena } from "./escenas-reglas";
import type { Indice, Leccion, Nivel, NivelId, Progreso } from "./tipos";

/**
 * Lectura de Yema desde la base. El contenido es público y cambia poco: va con
 * caché de una hora (o hasta revalidar la etiqueta "aprende"). El avance es de
 * cada persona y se lee con su sesión.
 */
function publico() {
  return crearClientePublico(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}

type FilaIndice = {
  leccion_id: string; titulo: string; ilustracion: string; orden_leccion: number;
  modulo_id: string; modulo: string; tipo: "semana" | "profundizar"; semana: number | null; orden_modulo: number;
  nivel_id: string; nivel: string; nivel_bajada: string; orden_nivel: number;
  tarjetas: number; preguntas: number; especies: string[] | null;
  /** Falta hasta aplicar la migración 0068: sin la columna, todo queda abierto. */
  libre?: boolean | null;
};

const leerIndiceCacheado = unstable_cache(
  async (): Promise<Indice> => {
    const { data, error } = await publico()
      .from("v_aprende_lecciones")
      .select("*")
      .order("orden_nivel")
      .order("orden_modulo")
      .order("orden_leccion")
      .range(0, 999);
    if (error) throw new Error(`aprende: índice: ${error.message}`);

    const niveles: Nivel[] = [];
    for (const f of (data ?? []) as FilaIndice[]) {
      let nivel = niveles.find((n) => n.id === f.nivel_id);
      if (!nivel) niveles.push((nivel = { id: f.nivel_id as NivelId, nombre: f.nivel, bajada: f.nivel_bajada, modulos: [] }));
      let modulo = nivel.modulos.find((m) => m.id === f.modulo_id);
      if (!modulo) nivel.modulos.push((modulo = { id: f.modulo_id, titulo: f.modulo, tipo: f.tipo, semana: f.semana, libre: f.libre ?? true, lecciones: [] }));
      modulo.lecciones.push({
        id: f.leccion_id,
        titulo: f.titulo,
        ilustracion: f.ilustracion as Escena,
        tarjetas: f.tarjetas,
        preguntas: f.preguntas,
        especies: f.especies ?? [],
      });
    }
    return niveles;
  },
  ["aprende-indice-v2"],
  { revalidate: 3600, tags: ["aprende"] },
);

/** Niveles, módulos y lecciones. Vacío si la base no responde o aún no tiene las tablas. */
export async function leerIndice(): Promise<Indice> {
  try {
    return await leerIndiceCacheado();
  } catch (e) {
    console.error("[aprende]", e instanceof Error ? e.message : e);
    return [];
  }
}

const leerLeccionCacheada = unstable_cache(
  async (id: string): Promise<Leccion | null> => {
    const sb = publico();
    const [leccion, tarjetas, preguntas] = await Promise.all([
      sb.from("aprende_lecciones").select("leccion_id, titulo, mision, fuente, ilustracion").eq("leccion_id", id).maybeSingle(),
      sb.from("aprende_tarjetas").select("n, parrafos, ilustracion").eq("leccion_id", id).order("n"),
      sb.from("aprende_preguntas").select("n, tarjeta_n, pregunta, opciones, correcta, por_que").eq("leccion_id", id).order("n"),
    ]);
    const error = leccion.error ?? tarjetas.error ?? preguntas.error;
    if (error) throw new Error(`aprende: lección ${id}: ${error.message}`);
    if (!leccion.data) return null;
    return {
      id: leccion.data.leccion_id,
      titulo: leccion.data.titulo,
      mision: leccion.data.mision,
      fuente: leccion.data.fuente,
      ilustracion: leccion.data.ilustracion as Escena,
      tarjetas: (tarjetas.data ?? []).map((t) => ({ n: t.n, parrafos: t.parrafos, ilustracion: t.ilustracion as Escena })),
      // En la base `correcta` cuenta desde 1 (opciones[correcta]); en la app, desde 0.
      preguntas: (preguntas.data ?? []).map((p) => ({
        n: p.n,
        tarjeta: p.tarjeta_n,
        pregunta: p.pregunta,
        opciones: p.opciones,
        correcta: p.correcta - 1,
        porQue: p.por_que,
      })),
    };
  },
  ["aprende-leccion-v1"],
  { revalidate: 3600, tags: ["aprende"] },
);

/** Una lección completa. `null` si no existe; lanza si la base falla. */
export function leerLeccion(id: string): Promise<Leccion | null> {
  return leerLeccionCacheada(id);
}

/** Lo que la persona ya terminó. Vacío si no hay sesión o la lectura falla. */
export async function leerProgreso(userId: string): Promise<Progreso> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("gf_aprende_progreso")
    .select("leccion_id, aciertos, semillas, completada_at")
    .eq("user_id", userId);
  if (error) {
    console.error("[aprende] progreso:", error.message);
    return {};
  }
  const out: Progreso = {};
  for (const f of data ?? []) out[f.leccion_id] = { aciertos: f.aciertos, semillas: f.semillas ?? 0, cuando: f.completada_at };
  return out;
}
