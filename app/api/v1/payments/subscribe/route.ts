import { NextResponse } from "next/server";
import { avisar } from "@/lib/alertas";
import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createSubscription,
} from "@/lib/payments/mercadopago";
import {
  type PlanTier,
  type BillingInterval,
  isPaidTier,
  PAGOS_HABILITADOS,
} from "@/lib/payments/plans";
import { hoyLocal } from "@/lib/climate/alertas";
import { leerFundador, leerPlanes } from "@/lib/planes/lectura";
import { PLAN_FUNDADOR, cobroDe, precioDe } from "@/lib/planes/logica";
import { TERMINOS_VERSION } from "@/lib/legal/terminos";

export const dynamic = "force-dynamic";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://gardenfoodv2.vercel.app";

function parse(input: {
  tier?: unknown;
  interval?: unknown;
}): { tier: PlanTier; interval: BillingInterval } | null {
  const tier = input.tier;
  const interval = input.interval;
  if (typeof tier !== "string" || !isPaidTier(tier) || (interval !== "monthly" && interval !== "yearly")) {
    return null;
  }
  return { tier, interval };
}

export async function POST(request: Request) {
  if (!PAGOS_HABILITADOS) {
    return NextResponse.json(
      { error: "Los planes de pago estarán disponibles muy pronto." },
      { status: 503 },
    );
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const email = user.email;
  if (!email) {
    return NextResponse.json({ error: "Missing user email" }, { status: 400 });
  }

  let body: { tier?: string; interval?: string; aceptoTerminos?: unknown; desde?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Ley del Consumidor (art. 3 bis Ley 19.496): sin aceptación explícita de los
  // términos no se inicia la contratación; se registra la prueba en el draft.
  if (body.aceptoTerminos !== true) {
    return NextResponse.json(
      { error: "Debes aceptar los Términos y Condiciones y la Política de privacidad" },
      { status: 400 },
    );
  }

  const parsed = parse(body);
  if (!parsed) {
    return NextResponse.json(
      {
        error:
          "tier and interval are required (basico|intermedio|full, monthly|yearly)",
      },
      { status: 400 },
    );
  }
  const { tier, interval } = parsed;

  const admin = createAdminClient();
  // El precio sale de la base (gf_planes), no del navegador ni del código.
  const plan = (await leerPlanes()).find((p) => p.clave === tier && p.dePago);
  if (!plan) {
    return NextResponse.json({ error: "Ese plan no está disponible." }, { status: 400 });
  }
  // Descuento fundador: solo en el plan Full y, sin plazo en la lista, para
  // siempre. La suscripción de Mercado Pago queda con ese monto en cada cobro
  // recurrente (mensual o anual), así que no hay que tocarla después.
  // Si el descuento tiene plazo (campañas antiguas), vale una vez: con una
  // suscripción con descuento ya cobrada, la siguiente va a precio de lista.
  let fundador = tier === PLAN_FUNDADOR ? await leerFundador(supabase, user.id) : null;
  // Con los pagos abiertos la lista fundador sigue: quien contrata Full y no
  // está en la lista toma un cupo aquí mismo, si quedan (la base lo controla).
  if (tier === PLAN_FUNDADOR && !fundador) {
    const { error: cupoError } = await supabase
      .from("gf_lista_fundador")
      .insert({ user_id: user.id, plan_interes: PLAN_FUNDADOR, acepta_aviso: true, origen: "planes" });
    if (!cupoError) {
      fundador = await leerFundador(supabase, user.id);
      revalidateTag("cupos-fundador", "max");
    } else if (cupoError.code !== "GF003" && cupoError.code !== "GF004") {
      console.error("[payments/subscribe] cupo fundador", cupoError.message);
    }
  }
  let usado = false;
  if (fundador && fundador.descuentoMeses !== null) {
    const r = await admin
      .from("gf_subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .not("descuento_pct", "is", null)
      .neq("status", "pending");
    usado = !!r.error || (r.count ?? 0) > 0;
  }
  const cobro = cobroDe(precioDe(plan, interval), usado ? null : fundador, hoyLocal());
  const amount = cobro.monto;
  // Quien paga desde la app no tiene sesión en el navegador: vuelve a una página
  // pública que la devuelve a la app.
  const backUrl = `${SITE_URL}/suscripcion/${body.desde === "app" ? "app" : "confirmar"}`;

  // Draft subscription row; its id is the Mercado Pago external_reference.
  const { data: draft, error: insertError } = await admin
    .from("gf_subscriptions")
    .insert({
      user_id: user.id,
      plan: tier,
      checkout_amount_clp: amount,
      precio_lista_clp: cobro.precioLista,
      descuento_pct: cobro.descuentoPct,
      descuento_hasta: cobro.descuentoHasta,
      interval,
      status: "pending",
      terminos_aceptados_at: new Date().toISOString(),
      terminos_aceptados_version: TERMINOS_VERSION,
    })
    .select("id")
    .single();
  if (insertError || !draft) {
    console.error("[payments/subscribe] draft insert failed", insertError);
    await avisar("pagos", "suscribirse: no se creó la suscripción");
    return NextResponse.json(
      { error: "Could not start subscription" },
      { status: 500 },
    );
  }

  // Optional collector guard for TEST: if MP_COLLECTOR_EMAIL is set we can pre-check
  const collectorEmail = process.env.MP_COLLECTOR_EMAIL?.toLowerCase().trim();
  if (collectorEmail && email.toLowerCase() === collectorEmail) {
    await admin.from("gf_subscriptions").delete().eq("id", draft.id);
    return NextResponse.json(
      {
        error:
          "Usa un email de prueba distinto al de tu cuenta de Mercado Pago. Crea un test_user en el dashboard de MP (test_user_...@testuser.com).",
      },
      { status: 400 },
    );
  }

  let created;
  try {
    created = await createSubscription({
      externalReference: draft.id,
      payerEmail: email,
      reason: `AgroFrutal ${plan.nombre} ${interval === "yearly" ? "anual" : "mensual"}`,
      transactionAmount: amount,
      interval,
      backUrl,
      // freeTrial desactivado temporalmente: el checkout con trial + UNDEFINED SOURCE estaba siendo rechazado por risk en sandbox MLC
      freeTrialDays: undefined,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[payments/subscribe] createSubscription failed", err);
    await admin.from("gf_subscriptions").delete().eq("id", draft.id);
    const isCollector =
      msg.toLowerCase().includes("collector") ||
      msg.toLowerCase().includes("payer and collector");
    if (isCollector) {
      return NextResponse.json(
        {
          error:
            "Usa un email de prueba distinto al de tu cuenta de Mercado Pago. Crea un test_user en el dashboard de MP (test_user_...@testuser.com) o inicia sesión con otro email.",
        },
        { status: 400 },
      );
    }
    await avisar("pagos", "suscribirse: Mercado Pago no creó el cobro");
    return NextResponse.json(
      { error: "Could not create subscription" },
      { status: 502 },
    );
  }

  const { error: updateError } = await admin
    .from("gf_subscriptions")
    .update({
      provider_subscription_id: created.subscriptionId,
      paid_via: "mercadopago",
    })
    .eq("id", draft.id)
    .select("id")
    .single();
  if (updateError) {
    console.error("[payments/subscribe] update failed", updateError);
    await avisar("pagos", "suscribirse: no se enlazó con Mercado Pago");
    return NextResponse.json({ error: "Could not link subscription" }, { status: 500 });
  }

  // Record the pending subscription on the profile; the webhook upgrades the
  // plan to active once Mercado Pago authorizes the preapproval.
  // Quien ya tiene una suscripción la conserva en su perfil hasta que la nueva
  // se pague: si deja el pago a medias, sigue con su plan y puede cancelarlo.
  const { error: profileError } = await admin
    .from("perfiles")
    .update({
      subscription_status: "pending",
      subscription_id: created.subscriptionId,
      payment_provider: "mercadopago",
    })
    .eq("id", user.id)
    .or("subscription_status.is.null,subscription_status.not.in.(active,canceled)");
  if (profileError) {
    console.error("[payments/subscribe] profile update failed", profileError);
  }

  return NextResponse.json({
    status: "pending",
    subscriptionId: created.subscriptionId,
    url: created.url,
    tier,
    interval,
    amount,
  });
}
