"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";

import { isAdmin } from "@/lib/auth/admin";
import { hoyLocal } from "@/lib/climate/alertas";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const ENTRADA = z.object({
  campanaId: z.string().uuid(),
  /** Título del aviso en Planes. */
  nombre: z.string().trim().min(1).max(60),
  /** Texto del aviso; null = el estándar. */
  aviso: z.string().trim().max(600).nullable(),
  activa: z.boolean(),
  /** Último día (AAAA-MM-DD) o null para dejarla abierta hasta apagarla. */
  hasta: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  arbolesGratis: z.number().int().min(1).max(1000),
  especiesTodas: z.boolean(),
  yemaCompleto: z.boolean(),
  descuentoPct: z.number().int().min(0).max(90),
  /** null = el descuento fundador no vence. */
  descuentoMeses: z.number().int().min(1).max(60).nullable(),
  /** Cuántas personas pueden ser fundadoras en total. */
  cuposFundador: z.number().int().min(1).max(10000),
});

export type ResultadoCampana = { ok: true } | { ok: false; error: string };

/**
 * Guarda la campaña desde el panel: la prende o apaga y ajusta lo que ofrece.
 * Al prenderla parte hoy (hora de Chile). Quienes ya están en la lista
 * fundador conservan el descuento con que se anotaron.
 */
export async function guardarCampana(input: z.input<typeof ENTRADA>): Promise<ResultadoCampana> {
  const parsed = ENTRADA.safeParse(input);
  if (!parsed.success) {
    const campo = parsed.error.issues[0]?.path[0];
    if (campo === "nombre") return { ok: false, error: "El título del aviso va entre 1 y 60 caracteres." };
    if (campo === "aviso") return { ok: false, error: "El texto del aviso no puede pasar de 600 caracteres." };
    return { ok: false, error: "Revisa los valores: hay alguno fuera de rango." };
  }

  const supabase = await createClient();
  if (!(await isAdmin(supabase))) return { ok: false, error: "Solo administradores." };

  const d = parsed.data;
  const hoy = hoyLocal();
  if (d.activa && d.hasta !== null && d.hasta < hoy) {
    return { ok: false, error: "La fecha de término ya pasó. Elige una fecha futura o déjala abierta." };
  }

  const admin = createAdminClient();
  const actual = await admin.from("gf_campanas").select("activa, desde").eq("campana_id", d.campanaId).maybeSingle();
  if (actual.error || !actual.data) return { ok: false, error: "No se encontró la campaña." };

  // Al prenderla (estaba apagada) parte hoy; si ya estaba prendida, conserva su inicio.
  const desde = d.activa ? (actual.data.activa && actual.data.desde ? actual.data.desde : hoy) : actual.data.desde;

  const { error } = await admin
    .from("gf_campanas")
    .update({
      nombre: d.nombre,
      aviso: d.aviso || null,
      activa: d.activa,
      desde,
      hasta: d.hasta,
      arboles_gratis: d.arbolesGratis,
      especies_todas: d.especiesTodas,
      yema_completo: d.yemaCompleto,
      descuento_pct: d.descuentoPct,
      descuento_meses: d.descuentoMeses,
      cupos_fundador: d.cuposFundador,
    })
    .eq("campana_id", d.campanaId);
  if (error) {
    console.error("[admin/campana]", error.message);
    return { ok: false, error: "No se pudo guardar la campaña." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  console.log(`[admin] ${user?.id} campaña ${d.campanaId} activa=${d.activa} hasta=${d.hasta ?? "abierta"}`);

  updateTag("planes");
  for (const ruta of ["/pricing", "/huerto", "/aprende", "/admin/campana"]) revalidatePath(ruta);
  return { ok: true };
}
