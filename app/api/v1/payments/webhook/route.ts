import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  mercadoPagoProvider,
  getAuthorizedPayment,
} from "@/lib/payments/mercadopago";
import { verifyPreapproval } from "@/lib/payments/preapproval";
import { verifyMercadoPagoSignature } from "@/lib/payments/signature";
import type { PaymentStatus } from "@/lib/payments/types";
import type { PatrocinioUpdate, PerfilUpdate } from "@/lib/supabase/tipos";

export const dynamic = "force-dynamic";

// Mercado Pago notifications (IPN) arrive as GET (?topic=&id=) or POST (JSON body).
// We always respond 200 so Mercado Pago does not retry/alert.
// Topics:
//   - payment                      -> one-time sponsorship charge
//   - preapproval | subscription_preapproval        -> subscription lifecycle
//   - subscription_authorized_payment               -> each recurring charge
// Signature: x-signature: ts=<ts>,v1=<hmac> ; x-request-id: <uuid>
// HMAC-SHA256 over manifest `id:<data.id>;request-id:<x-request-id>;ts:<ts>;` with MP_WEBHOOK_SECRET.
// Required in production (missing secret -> 500); dev-only warn-and-process otherwise.
// See https://www.mercadopago.com/developers/en/docs/your-integrations/notifications/webhooks

async function handle(request: Request): Promise<NextResponse> {
  const secret = process.env.MP_WEBHOOK_SECRET;
  const url = new URL(request.url);
  const xSignature = request.headers.get("x-signature") ?? "";
  const xRequestId = request.headers.get("x-request-id") ?? "";

  let rawBody = "";
  let bodyJson: Record<string, unknown> | null = null;
  try {
    rawBody = await request.text();
    bodyJson = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : null;
  } catch {
    // ignore
  }

  const bodyData = (bodyJson?.data ?? null) as { id?: string } | null;

  const topic: string | undefined =
    url.searchParams.get("topic") ??
    url.searchParams.get("type") ??
    (typeof bodyJson?.topic === "string" ? bodyJson.topic : undefined) ??
    (typeof bodyJson?.type === "string" ? bodyJson.type : undefined);
  const id: string | undefined =
    url.searchParams.get("id") ??
    url.searchParams.get("data.id") ??
    url.searchParams.get("resource") ??
    (typeof bodyJson?.id === "string" ? bodyJson.id : undefined) ??
    (bodyData?.id ?? undefined);

  if (secret) {
    const candidates = [
      url.searchParams.get("data.id"),
      url.searchParams.get("id"),
      bodyData?.id,
    ].filter((v): v is string => typeof v === "string" && v.length > 0);
    if (
      !verifyMercadoPagoSignature(xSignature, xRequestId, candidates, secret)
    ) {
      console.error("[payments/webhook] rejected: invalid signature");
      return NextResponse.json({ error: "invalid signature" }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === "production") {
    console.error(
      "[payments/webhook] rejected: MP_WEBHOOK_SECRET not set in production",
    );
    return NextResponse.json(
      { error: "webhook secret not configured" },
      { status: 500 },
    );
  } else {
    console.warn(
      "[payments/webhook] MP_WEBHOOK_SECRET not set; skipping signature validation (dev)",
    );
  }

  if (!topic || !id) {
    return NextResponse.json({ ok: true });
  }

  const admin = createAdminClient();

  if (topic.includes("authorized_payment")) {
    return await handleAuthorizedPayment(id, admin);
  }
  if (topic.includes("preapproval") || topic.includes("subscription")) {
    return await handleSubscription(id, admin);
  }
  if (topic.includes("payment")) {
    return await handlePayment(id, admin);
  }
  return NextResponse.json({ ok: true });
}

async function handlePayment(
  paymentId: string,
  admin: ReturnType<typeof createAdminClient>,
): Promise<NextResponse> {
  let status: PaymentStatus;
  let reference: string | undefined;
  try {
    const result = await mercadoPagoProvider.getStatus(paymentId);
    status = result.status;
    const raw = (result.raw ?? {}) as { external_reference?: string };
    reference = raw.external_reference;
  } catch (err) {
    console.error("[payments/webhook] getStatus failed", err);
    return NextResponse.json({ ok: true });
  }

  if (!reference) return NextResponse.json({ ok: true });

  const { data: sponsorship, error } = await admin
    .from("gf_sponsorships")
    .select("id, payment_status")
    .eq("id", reference)
    .maybeSingle();
  if (error || !sponsorship) return NextResponse.json({ ok: true });
  if (sponsorship.payment_status === "paid") return NextResponse.json({ ok: true });

  // El enum de la base (sponsorship_payment_status) no tiene "refunded": un
  // reembolso deja el patrocinio como fallido e inactivo.
  const estado = status === "refunded" ? "failed" : status;
  const update: PatrocinioUpdate = { payment_status: estado };
  if (estado === "paid") {
    update.provider_payment_id = paymentId;
    update.paid_at = new Date().toISOString();
    update.active = true;
  } else if (estado === "failed") {
    update.active = false;
  }

  const { error: updateError } = await admin
    .from("gf_sponsorships")
    .update(update)
    .eq("id", reference);
  if (updateError) {
    console.error("[payments/webhook] sponsorship update failed", updateError);
  }
  return NextResponse.json({ ok: true });
}

async function handleAuthorizedPayment(
  authorizedPaymentId: string,
  admin: ReturnType<typeof createAdminClient>,
): Promise<NextResponse> {
  let preapprovalId: string;
  try {
    const ap = await getAuthorizedPayment(authorizedPaymentId);
    preapprovalId = ap.preapprovalId;
  } catch (err) {
    console.error("[payments/webhook] getAuthorizedPayment failed", err);
    return NextResponse.json({ ok: true });
  }
  if (!preapprovalId) return NextResponse.json({ ok: true });
  return handleSubscription(preapprovalId, admin);
}

async function handleSubscription(
  subscriptionId: string,
  admin: ReturnType<typeof createAdminClient>,
): Promise<NextResponse> {
  let result;
  try {
    result = await mercadoPagoProvider.getSubscriptionStatus(subscriptionId);
  } catch (err) {
    console.error("[payments/webhook] getSubscriptionStatus failed", err);
    return NextResponse.json({ ok: true });
  }

  const reference = (result.raw as { external_reference?: unknown } | null)?.external_reference;
  if (typeof reference !== "string" || !reference) {
    return NextResponse.json({ ok: true });
  }

  const { data: draft } = await admin
    .from("gf_subscriptions")
    .select("id, user_id, plan, interval, checkout_amount_clp, provider_subscription_id")
    .eq("id", reference)
    .eq("provider_subscription_id", subscriptionId)
    .maybeSingle();
  if (!draft) return NextResponse.json({ ok: true });

  const verified = verifyPreapproval(draft, result);
  if (!verified) {
    console.error("[payments/webhook] purchase verification failed", draft.id);
    return NextResponse.json({ ok: true });
  }
  const { sub, grantsAccess, plan } = verified;

  const { error: subError } = await admin
    .from("gf_subscriptions")
    .update({
      status: sub,
      current_period_end: result.periodEnd ?? null,
      paid_via: "mercadopago",
    })
    .eq("id", draft.id);
  if (subError) {
    console.error("[payments/webhook] subscription update failed", subError);
    return NextResponse.json({ ok: true });
  }

  const profileUpdate: PerfilUpdate = {
    subscription_status: sub,
    subscription_id: subscriptionId,
    payment_provider: "mercadopago",
  };
  if (grantsAccess) profileUpdate.plan = plan;
  else if (sub === "canceled") profileUpdate.plan = "gratuito";

  const { error: profileError } = await admin
    .from("perfiles")
    .update(profileUpdate)
    .eq("id", draft.user_id);
  if (profileError) {
    console.error("[payments/webhook] profile update failed", profileError);
  }
  return NextResponse.json({ ok: true });
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
