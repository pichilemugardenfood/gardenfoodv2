"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { TIPOS_SOLICITUD, venceEl } from "./solicitudes";

const ENTRADA = z.object({ tipo: z.enum(TIPOS_SOLICITUD), detalle: z.string().trim().max(2000) });

export type ResultadoSolicitud = { ok: true; venceAt: string } | { ok: false; error: string };

/** Registra una solicitud de derechos de quien tiene la sesión, con su plazo de respuesta. */
export async function crearSolicitud(input: { tipo: string; detalle: string }): Promise<ResultadoSolicitud> {
  const parsed = ENTRADA.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Elige qué necesitas y usa hasta 2000 caracteres." };
  const { tipo, detalle } = parsed.data;
  if (tipo !== "bloqueo" && tipo !== "acceso" && tipo !== "portabilidad" && !detalle) {
    return { ok: false, error: "Cuéntanos qué dato o uso quieres que revisemos." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { ok: false, error: "Entra a tu cuenta para enviar la solicitud." };

  const ahora = new Date();
  const venceAt = venceEl(tipo, ahora).toISOString();
  // Escribe el servidor: el plazo y el estado no pueden venir del navegador.
  const { error } = await createAdminClient()
    .from("gf_solicitudes_datos")
    .insert({ user_id: user.id, correo: user.email, tipo, detalle, recibida_at: ahora.toISOString(), vence_at: venceAt });
  if (error) {
    if (error.code === "23505") return { ok: false, error: "Ya tienes una solicitud de este tipo en revisión." };
    console.error("[privacidad] solicitud:", error.message);
    return { ok: false, error: "No pudimos registrar tu solicitud. Vuelve a intentar o escríbenos por correo." };
  }
  revalidatePath("/admin/solicitudes");
  return { ok: true, venceAt };
}
