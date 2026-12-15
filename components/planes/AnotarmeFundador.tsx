"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";

import { DialogoFundador, type CampanaParaFundador, type PlanParaFundador } from "@/components/planes/DialogoFundador";
import { Button } from "@/components/ui/button";
import { PAGOS_HABILITADOS } from "@/lib/payments/plans";
import { esPlanDePago } from "@/lib/planes/logica";
import type { OrigenFundador } from "@/lib/planes/origenes";
import type { PlanDePago } from "@/lib/planes/tipos";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface Estado {
  conSesion: boolean;
  campana: CampanaParaFundador | null;
  planes: PlanParaFundador[];
  /** Plan que ya tiene anotado, si está en la lista. */
  anotado: PlanDePago | null;
}

// Una sola lectura por página aunque haya varios botones.
let lectura: Promise<Estado> | null = null;
const oyentes = new Set<(e: Estado) => void>();

async function leer(): Promise<Estado> {
  const supabase = createClient();
  const [{ data: sesion }, campana, planes] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("v_campana_vigente").select("nombre, hasta, descuento_pct, descuento_meses").maybeSingle(),
    supabase.from("gf_planes").select("clave, nombre, precio_mensual").eq("de_pago", true).eq("publico", true).order("orden"),
  ]);
  const user = sesion.user;
  const fila = user ? await supabase.from("gf_lista_fundador").select("plan_interes").eq("user_id", user.id).maybeSingle() : null;
  return {
    conSesion: !!user,
    campana: campana.data
      ? {
          nombre: campana.data.nombre ?? "Campaña",
          hasta: campana.data.hasta,
          descuentoPct: campana.data.descuento_pct ?? 0,
          descuentoMeses: campana.data.descuento_meses ?? 12,
        }
      : null,
    planes: (planes.data ?? []).flatMap((p) => (esPlanDePago(p.clave) ? [{ clave: p.clave, nombre: p.nombre, precioMensual: p.precio_mensual }] : [])),
    anotado: fila?.data && esPlanDePago(fila.data.plan_interes) ? fila.data.plan_interes : null,
  };
}

/**
 * El botón del embudo: «Quiero ser fundador». Va en cada punto donde alguien
 * choca con un límite de su plan mientras los pagos no abren.
 *
 * - Con campaña vigente y sin estar anotado: abre el diálogo para anotarse.
 * - Ya anotado: lo dice, sin volver a pedirlo.
 * - Sin sesión: lleva a crear la cuenta y vuelve a Planes con el diálogo abierto.
 * - Sin campaña, o con los pagos ya abiertos: es el enlace a Planes de siempre.
 */
export function AnotarmeFundador({
  plan,
  origen,
  variante = "default",
  className,
}: {
  /** Plan que se propone (el que destraba lo que la persona quería hacer). */
  plan: PlanDePago;
  origen: OrigenFundador;
  variante?: "default" | "outline";
  className?: string;
}) {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    let vivo = true;
    lectura ??= leer();
    lectura.then((e) => vivo && setEstado(e)).catch(() => (lectura = null));
    const oir = (e: Estado) => setEstado(e);
    oyentes.add(oir);
    return () => {
      vivo = false;
      oyentes.delete(oir);
    };
  }, []);

  const clase = cn("min-h-11", className);
  const aPlanes = (
    <Button variant={variante} className={clase} render={<Link href="/pricing" />}>
      Ver planes
    </Button>
  );
  // Mientras no se sabe si hay campaña, el enlace a Planes: nunca un botón que no hace nada.
  if (!estado || PAGOS_HABILITADOS || !estado.campana || estado.planes.length === 0) return aPlanes;

  if (!estado.conSesion) {
    return (
      <Button variant={variante} className={clase} render={<Link href={`/registro?next=${encodeURIComponent(`/pricing?fundador=${plan}&origen=${origen}`)}`} />}>
        Quiero ser fundador
      </Button>
    );
  }
  if (estado.anotado) {
    return (
      <span className={cn("inline-flex min-h-11 items-center gap-2 text-sm font-medium", className)}>
        <Check className="size-4 shrink-0 text-primary" aria-hidden />
        Ya eres fundador: te avisaremos
      </span>
    );
  }
  return (
    <>
      <Button variant={variante} className={clase} onClick={() => setAbierto(true)}>
        Quiero ser fundador
      </Button>
      <DialogoFundador
        abierto={abierto}
        alCerrar={() => setAbierto(false)}
        planes={estado.planes}
        planInicial={plan}
        campana={estado.campana}
        origen={origen}
        alAnotar={(anotado) => {
          const nuevo = { ...estado, anotado };
          lectura = Promise.resolve(nuevo);
          for (const o of oyentes) o(nuevo);
        }}
      />
    </>
  );
}
