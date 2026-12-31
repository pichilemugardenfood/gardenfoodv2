import { avisar } from "@/lib/alertas";
import type { createAdminClient } from "@/lib/supabase/admin";
import type { PerfilUpdate } from "@/lib/supabase/tipos";
import { cancelarSiSigue } from "./cancelar";
import { verifyPreapproval } from "./preapproval";
import type { SubscriptionStatusResult } from "./types";

type Admin = ReturnType<typeof createAdminClient>;

export type BorradorSuscripcion = {
  id: string;
  user_id: string;
  plan: string;
  interval: string;
  checkout_amount_clp: number | null;
  provider_subscription_id: string | null;
  current_period_end: string | null;
  created_at: string | null;
};

/** Columnas que necesita `aplicarEstadoPreapproval`. */
export const COLUMNAS_BORRADOR = "id, user_id, plan, interval, checkout_amount_clp, provider_subscription_id, current_period_end, created_at";

/**
 * Hasta cuándo sigue el acceso tras cancelar: el fin del período ya pagado si
 * todavía no llega; null si ya pasó o no se conoce (se baja al plan Gratis ya).
 */
export function finDelAcceso(periodEnd: string | null | undefined, ahora = Date.now()): string | null {
  if (!periodEnd) return null;
  const t = Date.parse(periodEnd);
  return Number.isFinite(t) && t > ahora ? new Date(t).toISOString() : null;
}

/**
 * Deja de cobrar una suscripción que otra reemplazó. Si Mercado Pago no
 * responde se avisa al equipo y queda activa: el próximo aviso de cobro lo
 * vuelve a intentar.
 */
async function cerrarReemplazada(admin: Admin, s: { id: string; provider_subscription_id: string | null }): Promise<void> {
  try {
    if (s.provider_subscription_id) await cancelarSiSigue(s.provider_subscription_id);
    const { error } = await admin.from("gf_subscriptions").update({ status: "canceled", cancel_at: new Date().toISOString() }).eq("id", s.id);
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("[payments] no se cerró la suscripción reemplazada", s.id, err);
    await avisar("pagos", "cambio de plan: no se canceló la suscripción anterior");
  }
}

/**
 * Lleva a la base lo que dice Mercado Pago de una suscripción (preapproval).
 * Lo usan el webhook y la verificación al volver del checkout, para que ambos
 * decidan igual:
 * - `authorized` da el plan pagado.
 * - `cancelled` deja el plan hasta el fin del período pagado (`cancel_at`);
 *   después lo baja `gf_vencer_suscripciones()` (pg_cron).
 * - Solo toca el perfil si esta es la suscripción que el perfil tiene ahora:
 *   una vieja cancelada no le quita el plan a una nueva activa.
 * - Una persona paga una sola: al activarse otra, la anterior se cancela. Y si
 *   llega un cobro de una ya reemplazada, se cancela esa y el plan no cambia.
 */
export async function aplicarEstadoPreapproval(admin: Admin, draft: BorradorSuscripcion, result: SubscriptionStatusResult) {
  const verified = verifyPreapproval(draft, result);
  if (!verified) return { ok: false as const, error: "verificación" };
  const { sub, grantsAccess, plan, interval, amount } = verified;
  const cancelada = sub === "canceled";

  let anteriores: { id: string; provider_subscription_id: string | null; created_at: string | null }[] = [];
  if (grantsAccess) {
    const activas = await admin
      .from("gf_subscriptions")
      .select("id, provider_subscription_id, created_at")
      .eq("user_id", draft.user_id)
      .eq("status", "active")
      .neq("id", draft.id);
    // Quien ya pagó recibe su plan igual; lo que no se pudo revisar, se avisa.
    if (activas.error) await avisar("pagos", "cambio de plan: no se pudo buscar la suscripción anterior");
    anteriores = activas.data ?? [];
    if (anteriores.some((a) => (a.created_at ?? "") > (draft.created_at ?? ""))) {
      await cerrarReemplazada(admin, draft);
      return { ok: true as const, sub: "canceled" as const, grantsAccess: false, plan, interval, amount, vigenteHasta: null };
    }
  }
  const vigenteHasta = cancelada ? finDelAcceso(draft.current_period_end) : null;

  const { error: subError } = await admin
    .from("gf_subscriptions")
    .update({
      status: sub,
      // Al cancelar, MP puede devolver una próxima fecha de cobro que ya no corre: se conserva la guardada.
      current_period_end: cancelada ? draft.current_period_end : (result.periodEnd ?? draft.current_period_end ?? null),
      ...(cancelada ? { cancel_at: vigenteHasta ?? new Date().toISOString() } : {}),
      paid_via: "mercadopago",
    })
    .eq("id", draft.id);
  if (subError) return { ok: false as const, error: `suscripción: ${subError.message}` };

  const { data: perfil } = await admin.from("perfiles").select("subscription_id").eq("id", draft.user_id).maybeSingle();
  const esLaActual = !perfil?.subscription_id || perfil.subscription_id === draft.provider_subscription_id;
  if (!grantsAccess && !esLaActual) return { ok: true as const, sub, grantsAccess, plan, interval, amount, vigenteHasta };

  const profileUpdate: PerfilUpdate = {
    subscription_status: sub,
    subscription_id: draft.provider_subscription_id,
    payment_provider: "mercadopago",
  };
  if (grantsAccess) profileUpdate.plan = plan;
  else if (cancelada && !vigenteHasta) profileUpdate.plan = "gratuito";

  const { error: profileError } = await admin.from("perfiles").update(profileUpdate).eq("id", draft.user_id);
  if (profileError) return { ok: false as const, error: `perfil: ${profileError.message}` };
  // Recién ahora, con el plan nuevo puesto: si algo falla antes, no queda sin ninguno.
  for (const a of anteriores) await cerrarReemplazada(admin, a);
  return { ok: true as const, sub, grantsAccess, plan, interval, amount, vigenteHasta };
}
