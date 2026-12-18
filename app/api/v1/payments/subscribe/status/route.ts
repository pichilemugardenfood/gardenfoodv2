import { NextResponse } from "next/server";
import { avisar } from "@/lib/alertas";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { mercadoPagoProvider } from "@/lib/payments/mercadopago";
import { COLUMNAS_BORRADOR, aplicarEstadoPreapproval } from "@/lib/payments/aplicar";

export const dynamic = "force-dynamic";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();

  const { data: draft, error: draftError } = await admin
    .from("gf_subscriptions")
    .select(COLUMNAS_BORRADOR)
    .eq("user_id", user.id)
    .not("provider_subscription_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (draftError) {
    console.error("[payments/subscribe/status] lookup failed", draftError);
    return NextResponse.json({ error: "No pending subscription" }, { status: 404 });
  }
  if (!draft?.provider_subscription_id) {
    return NextResponse.json({ error: "No pending subscription" }, { status: 404 });
  }

  let statusResult;
  try {
    statusResult = await mercadoPagoProvider.getSubscriptionStatus(
      draft.provider_subscription_id,
    );
  } catch (err) {
    console.error("[payments/subscribe/status] getStatus failed", err);
    await avisar("pagos", "confirmación: no se pudo leer la suscripción");
    return NextResponse.json({ error: "Could not verify subscription" }, { status: 502 });
  }

  const r = await aplicarEstadoPreapproval(admin, draft, statusResult);
  if (!r.ok) {
    console.error("[payments/subscribe/status] no se aplicó la suscripción", draft.id, r.error);
    await avisar("pagos", "confirmación: no se aplicó una suscripción a su cuenta");
    return NextResponse.json({ error: "No pudimos verificar la suscripción" }, { status: r.error === "verificación" ? 409 : 500 });
  }
  const { sub, grantsAccess, plan, interval, amount } = r;

  return NextResponse.json({
    status: sub,
    grantsAccess,
    subscriptionId: draft.provider_subscription_id,
    plan,
    interval,
    monto: amount,
  });
}
