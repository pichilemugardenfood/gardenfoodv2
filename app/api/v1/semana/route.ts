import { NextResponse, after } from "next/server";

import { anotarSugerenciasVistas } from "@/lib/bitacora/vistas";
import { sugerenciasDelMes } from "@/lib/calendario/sugerencias";
import { hoyLocal } from "@/lib/climate/alertas";
import { ATRIBUCION, ATRIBUCION_URL, climaDePerfil } from "@/lib/climate/pronostico";
import { getArboles, getHuertos, getPerfil, mapTarea } from "@/lib/huerto/data";
import type { SemanaMovil } from "@/lib/movil/contrato";
import { armarSemana, climaMovil, rangoDeTareas } from "@/lib/movil/semana";
import { leerAcceso } from "@/lib/planes/lectura";
import { ultimoDiaDeAgenda } from "@/lib/planes/logica";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * La semana de la persona, lista para dibujar en la app móvil: labores, clima
 * y árboles. Se calcula con el mismo motor que la agenda web, así una
 * corrección agronómica llega a la app sin publicar una versión nueva en las
 * tiendas.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const hoy = hoyLocal();
  const { desde, hasta } = rangoDeTareas(hoy);
  const [perfil, arboles, huertos, acceso, sugerencias, leidas] = await Promise.all([
    getPerfil(user.id),
    getArboles(user.id),
    getHuertos(user.id),
    leerAcceso(supabase),
    sugerenciasDelMes(user.id, Number(hoy.slice(5, 7))),
    supabase
      .from("gf_tareas")
      .select("id, fecha, especie, tipo, texto, origen_id, estado, created_at")
      .eq("user_id", user.id)
      .gte("fecha", desde)
      .lte("fecha", hasta)
      .order("fecha", { ascending: true }),
  ]);
  // Sin saber qué está hecho, todo volvería a salir como pendiente: mejor que
  // la app siga mostrando la última copia que guardó.
  if (leidas.error) {
    console.error("[movil/semana] tareas:", leidas.error.message);
    return NextResponse.json({ error: "No pudimos leer tus tareas" }, { status: 503 });
  }

  const clima = perfil?.comuna ? await climaDePerfil(perfil.comuna) : null;
  const nombre = (user.user_metadata as { nombre?: unknown } | null)?.nombre;

  after(() => anotarSugerenciasVistas(supabase, user.id, hoy, sugerencias));

  return NextResponse.json(
    armarSemana({
      hoy,
      nombre: typeof nombre === "string" && nombre.trim() ? nombre.trim().split(/\s+/)[0] : null,
      comuna: perfil?.comuna ?? null,
      plan: acceso.plan,
      agendaHasta: ultimoDiaDeAgenda(hoy, acceso.diasCalendario),
      tareas: (leidas.data as Parameters<typeof mapTarea>[0][]).map(mapTarea),
      sugerencias,
      arboles,
      huertos,
      clima: clima ? climaMovil(clima.pronostico, clima.alertas, { texto: ATRIBUCION, url: ATRIBUCION_URL }) : null,
    }) satisfies SemanaMovil,
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
