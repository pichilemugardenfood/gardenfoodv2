"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { plazoDeCampana } from "@/components/planes/SelloCampana";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { anotarseComoFundador } from "@/lib/planes/acciones";
import { formatoCLP, precioFundador, textoDescuento } from "@/lib/planes/logica";
import type { OrigenFundador } from "@/lib/planes/origenes";
import type { PlanDePago } from "@/lib/planes/tipos";

export interface PlanParaFundador {
  clave: PlanDePago;
  nombre: string;
  precioMensual: number;
}

export interface CampanaParaFundador {
  nombre: string;
  hasta: string | null;
  descuentoPct: number;
  descuentoMeses: number;
}

/**
 * El paso de «quiero ser fundador»: qué se gana, qué plan le interesa y el
 * permiso para escribirle. Es el mismo en todas las pantallas; `origen` deja
 * registrado desde cuál se anotó.
 */
export function DialogoFundador({
  abierto,
  alCerrar,
  planes,
  planInicial,
  campana,
  origen,
  alAnotar,
}: {
  abierto: boolean;
  alCerrar: () => void;
  planes: PlanParaFundador[];
  planInicial: PlanDePago;
  campana: CampanaParaFundador;
  origen: OrigenFundador;
  alAnotar?: (plan: PlanDePago) => void;
}) {
  const router = useRouter();
  const [elegido, setElegido] = useState<PlanDePago | null>(null);
  const [acepta, setAcepta] = useState(false);
  const [guardando, startTransition] = useTransition();
  const plan = elegido ?? (planes.some((p) => p.clave === planInicial) ? planInicial : planes[0]?.clave);

  function cerrar() {
    setElegido(null);
    setAcepta(false);
    alCerrar();
  }

  function anotar() {
    if (!plan) return;
    startTransition(async () => {
      const r = await anotarseComoFundador({ plan, aceptaAviso: true, origen });
      if (!r.ok) {
        toast.error(r.error);
        return;
      }
      toast.success("Listo, eres fundador. Te avisaremos por correo cuando abran los planes.");
      alAnotar?.(plan);
      cerrar();
      router.refresh();
    });
  }

  return (
    <Dialog open={abierto} onOpenChange={(abrir) => (abrir ? null : cerrar())}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg leading-tight">Sé fundador de AgroFrutal</DialogTitle>
          <DialogDescription className="pt-1 text-[15px] leading-relaxed text-foreground/80">
            Los planes pagados aún no abren. Si te anotas ahora ({plazoDeCampana(campana)}), cuando abran te avisamos por correo y tendrás{" "}
            {textoDescuento(campana.descuentoPct, campana.descuentoMeses)}. No se te cobra nada ahora.
          </DialogDescription>
        </DialogHeader>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold">¿Qué plan te interesa?</legend>
          {planes.map((p) => (
            <label
              key={p.clave}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-2 text-[15px] transition-colors ${plan === p.clave ? "border-foreground" : "border-border hover:border-foreground/40"}`}
            >
              <input type="radio" name="plan-fundador" checked={plan === p.clave} onChange={() => setElegido(p.clave)} className="size-4 shrink-0" />
              <span className="flex-1 font-medium">{p.nombre}</span>
              <span className="text-right text-[13px] text-muted-foreground tabular-nums">
                <span className="font-semibold text-foreground">{formatoCLP(precioFundador(p.precioMensual, campana.descuentoPct))}</span> al mes
                <span className="block">en vez de {formatoCLP(p.precioMensual)}</span>
              </span>
            </label>
          ))}
          <p className="text-[13px] text-muted-foreground">Puedes cambiarlo después; no te compromete a contratar.</p>
        </fieldset>
        <label className="flex min-h-11 items-start gap-3 text-sm">
          <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
          <span>Acepto que AgroFrutal me escriba al correo de mi cuenta para avisarme de la apertura de los planes.</span>
        </label>
        <DialogFooter>
          <Button variant="outline" className="min-h-11" onClick={cerrar}>
            Ahora no
          </Button>
          <Button className="min-h-11" disabled={!acepta || !plan || guardando} onClick={anotar}>
            Quiero ser fundador
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
