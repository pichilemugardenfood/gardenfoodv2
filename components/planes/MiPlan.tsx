"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import Link from "next/link";

import { AnotarmeFundador } from "@/components/planes/AnotarmeFundador";
import { SelloCampana } from "@/components/planes/SelloCampana";
import { Button } from "@/components/ui/button";
import { useConfirmar } from "@/components/ui/confirm-dialog";
import { NOMBRE_PLAN, fechaEnPalabras, formatoCLP, textoDescuento } from "@/lib/planes/logica";
import { createClient } from "@/lib/supabase/client";

interface Estado {
  plan: string;
  arboles: number | null;
  huertos: number | null;
  campana: { nombre: string; hasta: string | null } | null;
  fundador: { plan: string; pct: number; meses: number | null; desde: string } | null;
  /** La suscripción de Mercado Pago que tiene el perfil, si hay. */
  suscripcion: { estado: string; periodo: string; monto: number | null; renueva: string | null; hasta: string | null } | null;
}

/**
 * Perfil › Tu plan: qué plan tiene la persona, si una campaña le está subiendo
 * el cupo y si está en la lista fundador (con el descuento que tiene guardado).
 */
export function MiPlan() {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [version, setVersion] = useState(0);
  const [cancelando, setCancelando] = useState(false);
  const [confirmar, dialogo] = useConfirmar();

  async function cancelar() {
    const ok = await confirmar({
      titulo: "¿Cancelar tu suscripción?",
      descripcion:
        "Mercado Pago no te volverá a cobrar y conservas tu plan hasta el fin del período que ya pagaste. Si eres fundador, al volver a suscribirte mantienes tu precio mientras sigas en la lista.",
      confirmar: "Cancelar suscripción",
      destructiva: true,
    });
    if (!ok) return;
    setCancelando(true);
    try {
      const res = await fetch("/api/v1/payments/subscribe/cancel", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) toast.error(data.error ?? "No pudimos cancelar. Vuelve a intentar.");
      else {
        toast.success(data.hasta ? `Suscripción cancelada. Conservas tu plan hasta el ${fechaEnPalabras(String(data.hasta).slice(0, 10))}.` : "Suscripción cancelada.");
        setVersion((v) => v + 1);
      }
    } finally {
      setCancelando(false);
    }
  }

  useEffect(() => {
    let vivo = true;
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const [acceso, campana, fundador, perfil] = await Promise.all([
        supabase.rpc("gf_mi_acceso"),
        supabase.from("v_campana_vigente").select("campana_id, nombre, hasta").maybeSingle(),
        supabase.from("gf_lista_fundador").select("plan_interes, descuento_pct, descuento_meses, created_at").eq("user_id", user.id).maybeSingle(),
        supabase.from("perfiles").select("subscription_id").eq("id", user.id).maybeSingle(),
      ]);
      const subId = perfil.data?.subscription_id;
      const sub = subId
        ? (
            await supabase
              .from("gf_subscriptions")
              .select("status, interval, checkout_amount_clp, current_period_end, cancel_at")
              .eq("user_id", user.id)
              .eq("provider_subscription_id", subId)
              .maybeSingle()
          ).data
        : null;
      const a = acceso.data?.[0];
      if (!vivo || !a) return;
      setEstado({
        plan: a.plan,
        arboles: a.limite_arboles,
        huertos: a.limite_huertos,
        campana: campana.data && a.campana_id === campana.data.campana_id ? { nombre: campana.data.nombre ?? "Campaña", hasta: campana.data.hasta } : null,
        fundador: fundador.data
          ? { plan: fundador.data.plan_interes, pct: fundador.data.descuento_pct, meses: fundador.data.descuento_meses, desde: fundador.data.created_at.slice(0, 10) }
          : null,
        suscripcion:
          sub && (sub.status === "active" || sub.status === "canceled")
            ? {
                estado: sub.status,
                periodo: sub.interval,
                monto: sub.checkout_amount_clp,
                renueva: sub.current_period_end?.slice(0, 10) ?? null,
                hasta: sub.cancel_at?.slice(0, 10) ?? null,
              }
            : null,
      });
    })();
    return () => {
      vivo = false;
    };
  }, [version]);

  if (!estado) return null;
  const cupo = [
    estado.arboles === null ? "árboles ilimitados" : `${estado.arboles} ${estado.arboles === 1 ? "árbol" : "árboles"}`,
    estado.huertos === null ? "huertos ilimitados" : `${estado.huertos} ${estado.huertos === 1 ? "huerto" : "huertos"}`,
  ].join(" y ");

  return (
    <div className="flex flex-col gap-3 border-b pb-4">
      {dialogo}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="text-sm font-medium">Tu plan: {NOMBRE_PLAN[estado.plan] ?? estado.plan}</p>
          <p className="text-xs text-muted-foreground">Incluye {cupo}.</p>
          {estado.campana ? (
            <>
              <SelloCampana campana={estado.campana} className="mt-1" />
              <p className="max-w-[60ch] text-xs text-muted-foreground">
                {estado.campana.nombre} te sube el cupo de árboles mientras dure. Al terminar conservas los que hayas agregado.
              </p>
            </>
          ) : null}
        </div>
        {estado.campana && !estado.fundador ? (
          <AnotarmeFundador origen="perfil" variante="outline" />
        ) : (
          <Button variant="outline" className="min-h-11" render={<Link href="/pricing" />}>
            Ver planes
          </Button>
        )}
      </div>
      {estado.suscripcion ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted p-4">
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-sm font-semibold">
              Suscripción {estado.suscripcion.periodo === "yearly" ? "anual" : "mensual"}
              {estado.suscripcion.monto ? <span className="font-normal tabular-nums"> · {formatoCLP(estado.suscripcion.monto)} {estado.suscripcion.periodo === "yearly" ? "al año" : "al mes"}</span> : null}
            </p>
            <p className="text-[13px] text-muted-foreground">
              {estado.suscripcion.estado === "canceled"
                ? estado.suscripcion.hasta && estado.suscripcion.hasta >= new Date().toISOString().slice(0, 10)
                  ? `Cancelada. Conservas tu plan hasta el ${fechaEnPalabras(estado.suscripcion.hasta)}.`
                  : "Cancelada."
                : estado.suscripcion.renueva
                  ? `Se renueva sola el ${fechaEnPalabras(estado.suscripcion.renueva)} con Mercado Pago.`
                  : "Se renueva sola con Mercado Pago."}
            </p>
          </div>
          {estado.suscripcion.estado === "active" ? (
            <Button variant="outline" className="min-h-11" disabled={cancelando} onClick={cancelar}>
              {cancelando ? "Cancelando…" : "Cancelar suscripción"}
            </Button>
          ) : null}
        </div>
      ) : null}
      {estado.fundador ? (
        <div className="flex flex-col gap-1 rounded-2xl border border-primary/35 bg-primary/5 p-4">
          <p className="text-sm font-semibold">Estás en la lista fundador</p>
          <p className="max-w-[62ch] text-[13px] leading-relaxed text-foreground/80">
            Te anotaste el {fechaEnPalabras(estado.fundador.desde)} y tienes reservado un cupo del plan {NOMBRE_PLAN[estado.fundador.plan] ?? estado.fundador.plan}.
            Al suscribirte a ese plan tendrás {textoDescuento(estado.fundador.pct, estado.fundador.meses)}. Puedes salir de la
            lista en Planes.
          </p>
        </div>
      ) : null}
    </div>
  );
}
