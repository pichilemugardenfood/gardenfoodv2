"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { AnotarmeFundador } from "@/components/planes/AnotarmeFundador";
import { SelloCampana } from "@/components/planes/SelloCampana";
import { Button } from "@/components/ui/button";
import { NOMBRE_PLAN, fechaEnPalabras, textoDescuento } from "@/lib/planes/logica";
import { createClient } from "@/lib/supabase/client";

interface Estado {
  plan: string;
  arboles: number | null;
  huertos: number | null;
  campana: { nombre: string; hasta: string | null } | null;
  fundador: { plan: string; pct: number; meses: number; desde: string } | null;
}

/**
 * Perfil › Tu plan: qué plan tiene la persona, si una campaña le está subiendo
 * el cupo y si está en la lista fundador (con el descuento que tiene guardado).
 */
export function MiPlan() {
  const [estado, setEstado] = useState<Estado | null>(null);

  useEffect(() => {
    let vivo = true;
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const [acceso, campana, fundador] = await Promise.all([
        supabase.rpc("gf_mi_acceso"),
        supabase.from("v_campana_vigente").select("campana_id, nombre, hasta").maybeSingle(),
        supabase.from("gf_lista_fundador").select("plan_interes, descuento_pct, descuento_meses, created_at").eq("user_id", user.id).maybeSingle(),
      ]);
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
      });
    })();
    return () => {
      vivo = false;
    };
  }, []);

  if (!estado) return null;
  const cupo = [
    estado.arboles === null ? "árboles ilimitados" : `${estado.arboles} ${estado.arboles === 1 ? "árbol" : "árboles"}`,
    estado.huertos === null ? "huertos ilimitados" : `${estado.huertos} ${estado.huertos === 1 ? "huerto" : "huertos"}`,
  ].join(" y ");

  return (
    <div className="flex flex-col gap-3 border-b pb-4">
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
          <AnotarmeFundador plan="basico" origen="perfil" variante="outline" />
        ) : (
          <Button variant="outline" className="min-h-11" render={<Link href="/pricing" />}>
            Ver planes
          </Button>
        )}
      </div>
      {estado.fundador ? (
        <div className="flex flex-col gap-1 rounded-2xl border border-primary/35 bg-primary/5 p-4">
          <p className="text-sm font-semibold">Estás en la lista fundador</p>
          <p className="max-w-[62ch] text-[13px] leading-relaxed text-foreground/80">
            Te anotaste el {fechaEnPalabras(estado.fundador.desde)} para el plan {NOMBRE_PLAN[estado.fundador.plan] ?? estado.fundador.plan}. Cuando abran los
            planes pagados te avisamos por correo y, al suscribirte, tendrás {textoDescuento(estado.fundador.pct, estado.fundador.meses)}. Puedes cambiar de
            plan o salir de la lista en Planes.
          </p>
        </div>
      ) : null}
    </div>
  );
}
