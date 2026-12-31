import { NextResponse } from "next/server";

import { hoyLocal } from "@/lib/climate/alertas";
import { EMPRESA } from "@/lib/legal/empresa";
import type { PlanesMovil } from "@/lib/movil/contrato";
import { descuentoFundador, planesParaContratar, suscripcionMovil } from "@/lib/movil/planes";
import { PAGOS_HABILITADOS } from "@/lib/payments/plans";
import { ahorroAnualPct } from "@/lib/planes/logica";
import { leerAcceso, leerCampanaVigente, leerCuposFundador, leerFundador, leerPlanes } from "@/lib/planes/lectura";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Qué puede contratar la persona y qué paga hoy. El cobro lo vuelve a calcular
 * `POST /api/v1/payments/subscribe`: un precio que llegue de la app no cuenta.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const [acceso, planes, campana, cupos, fundador, perfil] = await Promise.all([
    leerAcceso(supabase),
    leerPlanes(),
    leerCampanaVigente(),
    leerCuposFundador(),
    leerFundador(supabase, user.id),
    supabase.from("perfiles").select("subscription_id").eq("id", user.id).maybeSingle(),
  ]);
  const id = perfil.data?.subscription_id;
  const suscripcion = id
    ? await supabase
        .from("gf_subscriptions")
        .select("plan, status, interval, checkout_amount_clp, current_period_end, cancel_at")
        .eq("user_id", user.id)
        .eq("provider_subscription_id", id)
        .maybeSingle()
    : null;
  if (perfil.error || suscripcion?.error || planes.length === 0) {
    return NextResponse.json({ error: "No pudimos leer tu plan" }, { status: 503 });
  }

  const hoy = hoyLocal();
  return NextResponse.json(
    {
      abiertos: PAGOS_HABILITADOS,
      ahorroPct: ahorroAnualPct(planes.filter((p) => p.dePago)),
      planes: PAGOS_HABILITADOS ? planesParaContratar(planes, acceso.plan, descuentoFundador(fundador, campana, cupos), hoy) : [],
      suscripcion: suscripcionMovil(suscripcion?.data ?? null, planes, hoy),
      correo: EMPRESA.correo,
    } satisfies PlanesMovil,
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
