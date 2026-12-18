"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isAdmin } from "@/lib/auth/admin";
import { TIPOS_SOLICITUD, prorroga, venceEl } from "@/lib/privacy/solicitudes";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type Resultado = { ok: true } | { ok: false; error: string };

const GESTION = z.discriminatedUnion("accion", [
  z.object({ accion: z.literal("revisar"), id: z.uuid() }),
  z.object({ accion: z.literal("prorrogar"), id: z.uuid() }),
  z.object({ accion: z.literal("levantar"), id: z.uuid() }),
  z.object({ accion: z.enum(["aceptada", "rechazada"]), id: z.uuid(), respuesta: z.string().trim().min(1).max(4000) }),
]);
export type Gestion = z.input<typeof GESTION>;

const SIN_PERMISO: Resultado = { ok: false, error: "Solo administradores." };

/** Avanza una solicitud. Cada cambio exige el estado previo, así dos administradores no se pisan. */
export async function gestionarSolicitud(input: Gestion): Promise<Resultado> {
  if (!(await isAdmin(await createClient()))) return SIN_PERMISO;
  const parsed = GESTION.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Escribe la respuesta que verá la persona." };
  const g = parsed.data;

  const tabla = () => createAdminClient().from("gf_solicitudes_datos");
  const ahora = new Date().toISOString();
  const { data: s, error: lectura } = await tabla().select("tipo, estado, vence_at, prorrogada_at").eq("id", g.id).maybeSingle();
  if (lectura || !s) return { ok: false, error: "No se pudo leer la solicitud." };

  const abierta = ["recibida", "en_proceso"];
  let cambio;
  if (g.accion === "revisar") {
    cambio = tabla().update({ estado: "en_proceso" }).eq("id", g.id).eq("estado", "recibida");
  } else if (g.accion === "prorrogar") {
    const hasta = prorroga(s);
    if (!hasta) return { ok: false, error: "Esta solicitud ya no se puede prorrogar." };
    cambio = tabla().update({ vence_at: hasta.toISOString(), prorrogada_at: ahora }).eq("id", g.id).in("estado", abierta).is("prorrogada_at", null);
  } else if (g.accion === "levantar") {
    cambio = tabla().update({ levantado_at: ahora }).eq("id", g.id).eq("tipo", "bloqueo").eq("estado", "aceptada").is("levantado_at", null);
  } else {
    cambio = tabla().update({ estado: g.accion, respuesta: g.respuesta, cerrada_at: ahora }).eq("id", g.id).in("estado", abierta);
  }
  const { data, error } = await cambio.select("id");
  if (error) {
    console.error("[admin] solicitud:", error.message);
    return { ok: false, error: "No se pudo guardar." };
  }
  if (data.length === 0) return { ok: false, error: "La solicitud ya cambió de estado. Recarga la página." };
  revalidatePath("/admin/solicitudes");
  return { ok: true };
}

const MANUAL = z.object({
  correo: z.email().max(320),
  tipo: z.enum(TIPOS_SOLICITUD),
  detalle: z.string().trim().max(2000),
  recibida: z.iso.date(),
});

/** Registra una solicitud que llegó por correo. El plazo corre desde el día en que se recibió. */
export async function registrarSolicitudPorCorreo(input: z.input<typeof MANUAL>): Promise<Resultado> {
  if (!(await isAdmin(await createClient()))) return SIN_PERMISO;
  const parsed = MANUAL.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Revisa el correo y la fecha." };
  const { correo, tipo, detalle } = parsed.data;
  const recibida = new Date(`${parsed.data.recibida}T12:00:00Z`);
  if (recibida.getTime() > Date.now() + 24 * 60 * 60 * 1000) return { ok: false, error: "La fecha no puede ser futura." };

  const admin = createAdminClient();
  // Con cuenta queda asociada: la persona la ve en su perfil y un bloqueo se aplica de verdad.
  const { data: perfil, error: lectura } = await admin.from("perfiles").select("id").eq("email", correo.toLowerCase()).limit(1).maybeSingle();
  if (lectura) return { ok: false, error: "No se pudo buscar la cuenta." };
  const { error } = await admin.from("gf_solicitudes_datos").insert({
    user_id: perfil?.id ?? null,
    correo: correo.toLowerCase(),
    tipo,
    detalle,
    recibida_at: recibida.toISOString(),
    vence_at: venceEl(tipo, recibida).toISOString(),
  });
  if (error) return { ok: false, error: error.code === "23505" ? "Esa persona ya tiene una solicitud de este tipo abierta." : "No se pudo guardar." };
  revalidatePath("/admin/solicitudes");
  return { ok: true };
}
