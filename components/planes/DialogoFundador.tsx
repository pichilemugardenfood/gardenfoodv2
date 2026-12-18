"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ContadorFundador } from "@/components/planes/ContadorFundador";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { anotarseComoFundador } from "@/lib/planes/acciones";
import { PLAN_FUNDADOR, formatoCLP, precioAlMes, precioFundador, textoDescuento } from "@/lib/planes/logica";
import type { OrigenFundador } from "@/lib/planes/origenes";
import type { CuposFundador, Periodo, PlanDePago } from "@/lib/planes/tipos";

export interface PlanParaFundador {
  clave: PlanDePago;
  nombre: string;
  precioMensual: number;
  /** Precio anual de lista; si viene, se muestra lo que queda al mes pagando anual. */
  precioAnual?: number;
}

export interface CampanaParaFundador {
  nombre: string;
  hasta: string | null;
  descuentoPct: number;
  /** null = para siempre. */
  descuentoMeses: number | null;
}

/**
 * El paso de «quiero ser fundador»: el precio fundador del plan Full, cuántos
 * cupos quedan y el permiso para escribirle. Es el mismo en todas las
 * pantallas; `origen` deja registrado desde cuál se anotó.
 */
export function DialogoFundador({
  abierto,
  alCerrar,
  planes,
  campana,
  cupos,
  periodo = "yearly",
  origen,
  alAnotar,
}: {
  abierto: boolean;
  alCerrar: () => void;
  /** Los planes de pago; se usa solo el Full. */
  planes: PlanParaFundador[];
  campana: CampanaParaFundador;
  cupos: CuposFundador | null;
  /** Período con que se muestra el precio al mes; por defecto anual, igual que Planes. */
  periodo?: Periodo;
  origen: OrigenFundador;
  alAnotar?: (plan: PlanDePago) => void;
}) {
  const router = useRouter();
  const [acepta, setAcepta] = useState(false);
  const [guardando, startTransition] = useTransition();
  const full = planes.find((p) => p.clave === PLAN_FUNDADOR);
  const sinCupos = cupos !== null && cupos.quedan <= 0;

  function cerrar() {
    setAcepta(false);
    alCerrar();
  }

  function anotar() {
    startTransition(async () => {
      const r = await anotarseComoFundador({ plan: PLAN_FUNDADOR, aceptaAviso: true, origen });
      if (!r.ok) {
        toast.error(r.error);
        router.refresh();
        return;
      }
      toast.success("Listo, eres fundador. Te avisaremos por correo cuando abra el plan Full.");
      alAnotar?.(PLAN_FUNDADOR);
      cerrar();
      router.refresh();
    });
  }

  // Mismo precio que la tarjeta de Planes: en anual, el total repartido en 12 (si se conoce el anual).
  const anual = periodo === "yearly" && full?.precioAnual ? full.precioAnual : null;
  const alMes = full ? precioFundador(anual ? precioAlMes({ precioMensual: full.precioMensual, precioAnual: anual }, "yearly") : full.precioMensual, campana.descuentoPct) : null;
  return (
    <Dialog open={abierto} onOpenChange={(abrir) => (abrir ? null : cerrar())}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg leading-tight">Sé fundador de AgroFrutal</DialogTitle>
          <DialogDescription className="pt-1 text-[15px] leading-relaxed text-foreground/80">
            {cupos ? `Solo las primeras ${cupos.total} personas` : "Solo las primeras personas"} que se anoten tendrán el plan {full?.nombre ?? "Full"} con{" "}
            {textoDescuento(campana.descuentoPct, campana.descuentoMeses)}. Te avisamos por correo cuando abra. No se te cobra nada ahora.
          </DialogDescription>
        </DialogHeader>
        {full && alMes !== null ? (
          <div className="flex flex-col gap-3 rounded-2xl bg-damasco-suave p-4 text-damasco-tinta">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-heading text-3xl font-bold tracking-tight tabular-nums">{formatoCLP(alMes)}</span>
              <span className="text-[15px]">al mes</span>
              <span className="text-[14px] tabular-nums line-through opacity-70">{formatoCLP(full.precioMensual)}</span>
            </p>
            <p className="-mt-2 text-[13px] opacity-80">{anual ? "Facturado anualmente" : "Facturado cada mes"}</p>
            <p className="text-[13px] leading-snug">
              Plan {full.nombre} completo, con todas las especies y árboles ilimitados. El precio fundador queda fijo mientras mantengas tu suscripción.
            </p>
            {cupos ? <ContadorFundador cupos={cupos} /> : null}
          </div>
        ) : null}
        <label className="flex min-h-11 items-start gap-3 text-sm">
          <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
          <span>Acepto que AgroFrutal me escriba al correo de mi cuenta para avisarme de la apertura de los planes.</span>
        </label>
        <DialogFooter>
          <Button variant="outline" className="min-h-11" onClick={cerrar}>
            Ahora no
          </Button>
          <Button className="min-h-11" disabled={!acepta || !full || guardando || sinCupos} onClick={anotar}>
            {sinCupos ? "Sin cupos" : "Reservar mi cupo"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
