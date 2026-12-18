import { NextResponse } from "next/server";

import { avisar } from "@/lib/alertas";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { leerTodo } from "@/lib/supabase/paginar";

export const dynamic = "force-dynamic";

/**
 * Todo lo que se guarda de una persona: sección del archivo → tabla, columna
 * de la cuenta y columnas que ordenan sin empates (para paginar). Una tabla
 * nueva con datos de la cuenta se agrega aquí; un test lo exige.
 */
const SECCIONES = {
  perfil: ["perfiles", "id", ["id"]],
  huertos: ["gf_huertos", "user_id", ["id"]],
  arboles: ["gf_arboles", "user_id", ["id"]],
  tareas: ["gf_tareas", "user_id", ["id"]],
  registroCosechas: ["gf_registro", "user_id", ["id"]],
  aplicacionesFertilizante: ["gf_aplicaciones", "user_id", ["id"]],
  especiesElegidas: ["gf_especies_elegidas", "user_id", ["especie"]],
  sugerenciasVistas: ["gf_sugerencias_vistas", "user_id", ["mes", "origen_id"]],
  leccionesHechas: ["gf_aprende_progreso", "user_id", ["leccion_id"]],
  listaFundador: ["gf_lista_fundador", "user_id", ["created_at"]],
  suscripciones: ["gf_subscriptions", "user_id", ["id"]],
  consentimientos: ["gf_user_consents", "user_id", ["id"]],
  historialConsentimientos: ["gf_consentimientos_historial", "user_id", ["id"]],
  solicitudesDeDerechos: ["gf_solicitudes_datos", "user_id", ["id"]],
  perfilComercial: ["gf_user_audiences", "user_id", ["id"]],
  eventosTelemetria: ["gf_analytics_events", "user_id", ["created_at", "id"]],
} as const;

// ARSOP — portabilidad: el titular descarga todos sus datos en JSON. O va
// completo o falla: un archivo al que le falta algo no puede parecer íntegro.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const uid = user.id;

  let datos: Record<string, unknown[]>;
  try {
    // Service role: la telemetría y el perfil comercial no tienen lectura propia
    // por RLS. Cada consulta va filtrada por la cuenta de la sesión.
    const admin = createAdminClient();
    datos = Object.fromEntries(
      await Promise.all(
        Object.entries(SECCIONES).map(async ([seccion, [tabla, columna, orden]]) => {
          const filas = await leerTodo<unknown>((desde, hasta) => {
            // La tabla es dinámica: el tipo de la fila no importa para copiarla.
            let consulta = admin.from(tabla as "gf_tareas").select("*").eq(columna as "user_id", uid);
            for (const c of orden) consulta = consulta.order(c);
            return consulta.range(desde, hasta);
          });
          return [seccion, filas] as const;
        }),
      ),
    );
  } catch (err) {
    console.error("[privacidad] exportación", err);
    await avisar("datos", "descargar mis datos");
    return NextResponse.json({ error: "No pudimos reunir todos tus datos. Vuelve a intentar en unos minutos." }, { status: 500 });
  }

  const ahora = new Date().toISOString();
  const exporte = { generadoEn: ahora, titular: { id: uid, email: user.email }, datos };
  const nombre = `gardenfood-datos-${uid.slice(0, 8)}-${ahora.slice(0, 10)}.json`;
  return new NextResponse(JSON.stringify(exporte, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nombre}"`,
      "Cache-Control": "no-store",
    },
  });
}
