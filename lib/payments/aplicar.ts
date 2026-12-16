import type { createAdminClient } from "@/lib/supabase/admin";
import type { PerfilUpdate } from "@/lib/supabase/tipos";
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
};

/** Columnas que necesita `aplicarEstadoPreapproval`. */
export const COLUMNAS_BORRADOR = "id, user_id, plan, interval, checkout_amount_clp, provider_subscription_id, current_period_end";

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
 * Lleva a la base lo que dice Mercado Pago de una suscripción (preapproval).
 * Lo usan el webhook y la verificación al volver del checkout, para que ambos
 * decidan igual:
 * - `authorized` da el plan pagado.
 * - `cancelled` deja el plan hasta el fin del período pagado (`cancel_at`);
 *   después lo baja `gf_vencer_suscripciones()` (pg_cron).
 * - Solo toca el perfil si esta es la suscripción que el perfil tiene ahora:
 *   una vieja cancelada no le quita el plan a una nueva activa.
 */
export async function aplicarEstadoPreapproval(admin: Admin, draft: BorradorSuscripcion, result: SubscriptionStatusResult) {
  const verified = verifyPreapproval(draft, result);
  if (!verified) return { ok: false as const, error: "verificación" };
  const { sub, grantsAccess, plan, interval, amount } = verified;
  const cancelada = sub === "canceled";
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
  return { ok: true as const, sub, grantsAccess, plan, interval, amount, vigenteHasta };
}
