"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { leerAcceso } from "@/lib/planes/lectura";
import { leerIndice, leerLeccion } from "./lectura";
import { leccionAbierta } from "./logica";

const ENTRADA = z.object({
  leccionId: z.string().regex(/^[A-Z]{1,2}\d{1,2}\.\d{1,2}$/),
  aciertos: z.number().int().min(0).max(50),
});

export type ResultadoLeccion =
  | { ok: true; aciertos: number; semillas: number; ganadas: number }
  | { ok: false; error: string };

/**
 * Deja una lección como terminada. Repetirla conserva el mejor resultado: las
 * semillas solo suben si esta vez hubo más aciertos al primer intento.
 */
export async function completarLeccion(input: { leccionId: string; aciertos: number }): Promise<ResultadoLeccion> {
  const parsed = ENTRADA.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Lección no válida." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Tu sesión se cerró. Vuelve a entrar para guardar tu avance." };

  let leccion;
  try {
    leccion = await leerLeccion(parsed.data.leccionId);
  } catch {
    return { ok: false, error: "No se pudo guardar tu avance. Revisa la conexión y vuelve a intentar." };
  }
  if (!leccion) return { ok: false, error: "Esa lección ya no existe." };

  const [indice, acceso] = await Promise.all([leerIndice(), leerAcceso(supabase)]);
  if (!leccionAbierta(indice, leccion.id, acceso.yemaCompleto)) {
    return { ok: false, error: "Esta lección es parte de Yema completo, del plan Full." };
  }

  // Los aciertos los cuenta el navegador; aquí solo se acotan a lo posible.
  const aciertos = Math.min(parsed.data.aciertos, leccion.preguntas.length);

  const previa = await supabase
    .from("gf_aprende_progreso")
    .select("aciertos, semillas")
    .eq("user_id", user.id)
    .eq("leccion_id", leccion.id)
    .maybeSingle();
  if (previa.error) return { ok: false, error: "No se pudo guardar tu avance. Revisa la conexión y vuelve a intentar." };

  if (previa.data && previa.data.aciertos >= aciertos) {
    return { ok: true, aciertos, semillas: previa.data.semillas ?? 0, ganadas: 0 };
  }

  const guardada = await supabase
    .from("gf_aprende_progreso")
    .upsert(
      { user_id: user.id, leccion_id: leccion.id, aciertos, ...(previa.data ? {} : { completada_at: new Date().toISOString() }) },
      { onConflict: "user_id,leccion_id" },
    )
    .select("semillas")
    .single();
  if (guardada.error) return { ok: false, error: "No se pudo guardar tu avance. Revisa la conexión y vuelve a intentar." };

  revalidatePath("/aprende");
  const semillas = guardada.data.semillas ?? 0;
  return { ok: true, aciertos, semillas, ganadas: semillas - (previa.data?.semillas ?? 0) };
}
