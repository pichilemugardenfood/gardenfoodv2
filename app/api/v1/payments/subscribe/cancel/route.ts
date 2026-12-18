import { NextResponse } from "next/server";

import { COLUMNAS_BORRADOR, aplicarEstadoPreapproval } from "@/lib/payments/aplicar";
import { cancelSubscription, mercadoPagoProvider } from "@/lib/payments/mercadopago";
import { avisar } from "@/lib/alertas";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Cancela la suscripción de quien tiene la sesión (lo prometen los términos:
 * «cancelar cuando quieras desde tu perfil»). Mercado Pago deja de cobrar y el
 * plan sigue hasta el fin del período ya pagado.
 */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Entra a tu cuenta." }, { status: 401 });

  const admin = createAdminClient();
  const { data: perfil } = await admin.from("perfiles").select("subscription_id").eq("id", user.id).maybeSingle();
  if (!perfil?.subscription_id) return NextResponse.json({ error: "No tienes una suscripción activa." }, { status: 404 });

  const { data: draft } = await admin
    .from("gf_subscriptions")
    .select(COLUMNAS_BORRADOR)
    .eq("user_id", user.id)
    .eq("provider_subscription_id", perfil.subscription_id)
    .maybeSingle();
  if (!draft) return NextResponse.json({ error: "No encontramos tu suscripción." }, { status: 404 });

  try {
    await cancelSubscription(perfil.subscription_id);
  } catch (err) {
    console.error("[payments/cancel] MP", err);
    await avisar("pagos", "cancelar: Mercado Pago no canceló la suscripción");
    return NextResponse.json({ error: "Mercado Pago no respondió. Vuelve a intentar en unos minutos." }, { status: 502 });
  }

  // Se lee de vuelta para guardar lo que quedó en Mercado Pago, no lo que se pidió.
  try {
    const result = await mercadoPagoProvider.getSubscriptionStatus(perfil.subscription_id);
    const r = await aplicarEstadoPreapproval(admin, draft, result);
    if (!r.ok) {
      console.error("[payments/cancel] no se aplicó", draft.id, r.error);
      await avisar("pagos", "cancelar: se canceló en Mercado Pago pero no en la app");
    }
    return NextResponse.json({ ok: true, hasta: r.ok ? r.vigenteHasta : null });
  } catch (err) {
    console.error("[payments/cancel] lectura", err);
    return NextResponse.json({ ok: true, hasta: null });
  }
}
