import { cancelarSiSigue } from "@/lib/payments/cancelar";
import type { createAdminClient } from "@/lib/supabase/admin";

/**
 * Deja a la cuenta sin cobros futuros antes de borrarla. Si una suscripción que
 * cobra (o puede volver a cobrar) no se pudo cancelar, lanza: borrar la cuenta
 * dejaría un cobro sin dueño. Un checkout que nunca se pagó no frena el borrado.
 */
export async function cancelarSuscripciones(admin: ReturnType<typeof createAdminClient>, userId: string): Promise<void> {
  const { data, error } = await admin
    .from("gf_subscriptions")
    .select("provider_subscription_id, status")
    .eq("user_id", userId)
    .neq("status", "canceled")
    .not("provider_subscription_id", "is", null);
  if (error) throw new Error(error.message);

  for (const s of data) {
    if (!s.provider_subscription_id) continue;
    try {
      await cancelarSiSigue(s.provider_subscription_id);
    } catch (err) {
      if (s.status !== "pending") throw err;
      console.warn("[privacidad] checkout pendiente sin cancelar en Mercado Pago", err);
    }
  }
}
