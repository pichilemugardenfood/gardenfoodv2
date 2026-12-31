"use client";

import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EMPRESA } from "@/lib/legal/empresa";
import { formatoCLP, textoDescuento } from "@/lib/planes/logica";
import type { Periodo } from "@/lib/planes/tipos";

/**
 * El paso previo a pagar: cuánto se cobra, cada cuánto y las condiciones que la
 * Ley del Consumidor pide informar antes de contratar (cobro recurrente,
 * retracto, cancelación). Pulsar «Aceptar y pagar» es la aceptación que se
 * registra con la suscripción, por eso el texto va justo encima del botón.
 */
export function DialogoContratar({
  abierto,
  alCerrar,
  alAceptar,
  plan,
  monto,
  montoLista,
  descuento,
  periodo,
  reemplaza,
  enviando,
  error,
}: {
  abierto: boolean;
  alCerrar: () => void;
  alAceptar: () => void;
  plan: string;
  /** Lo que se cobra en cada período, con el descuento ya aplicado. */
  monto: number;
  montoLista: number;
  descuento: { descuentoPct: number; descuentoMeses: number | null } | null;
  periodo: Periodo;
  /** Nombre del plan que ya paga y que este reemplaza. */
  reemplaza: string | null;
  enviando: boolean;
  error: string | null;
}) {
  const anual = periodo === "yearly";
  return (
    <Dialog open={abierto} onOpenChange={(abrir) => (abrir || enviando ? null : alCerrar())}>
      <DialogContent className="gap-5">
        <DialogHeader>
          <DialogTitle className="text-lg leading-tight">Suscribirte al plan {plan}</DialogTitle>
          <DialogDescription>
            Se cobra hoy y se renueva solo cada {anual ? "año" : "mes"}, hasta que canceles.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl bg-stage p-4 dark:bg-background">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-heading text-3xl font-bold tracking-tight tabular-nums">{formatoCLP(monto)}</span>
            <span className="text-[15px]">{anual ? "al año" : "al mes"}</span>
            {monto < montoLista ? <span className="text-[14px] text-muted-foreground tabular-nums line-through">{formatoCLP(montoLista)}</span> : null}
          </p>
          <p className="mt-1 text-[13px] text-muted-foreground">
            IVA incluido{descuento ? ` · ${textoDescuento(descuento.descuentoPct, descuento.descuentoMeses)}` : ""}
          </p>
        </div>

        <ul className="flex flex-col gap-2.5 text-[14px] leading-snug">
          {[
            ...(reemplaza ? [`Reemplaza tu plan ${reemplaza}: ese no se te cobra más. Los días que ya pagaste no se devuelven ni se suman al nuevo.`] : []),
            "Cancelas cuando quieras desde tu perfil.",
            <>
              Tienes 10 días corridos para arrepentirte (derecho de retracto, art. 3 bis de la Ley 19.496). Escríbenos a{" "}
              <a className="underline" href={`mailto:${EMPRESA.correo}`}>{EMPRESA.correo}</a>.
            </>,
            "Pagas en el sitio de Mercado Pago, con débito automático.",
          ].map((texto, i) => (
            <li key={i} className="flex gap-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <span>{texto}</span>
            </li>
          ))}
        </ul>

        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}

        <div className="flex flex-col gap-3">
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Al continuar aceptas los{" "}
            <Link className="underline hover:text-foreground" href="/legal/terminos" target="_blank">Términos y Condiciones</Link> y la{" "}
            <Link className="underline hover:text-foreground" href="/legal/privacidad" target="_blank">Política de privacidad</Link>.
          </p>
          <Button size="lg" className="min-h-12 w-full" disabled={enviando} onClick={alAceptar}>
            {enviando ? "Redirigiendo a Mercado Pago…" : "Aceptar y pagar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
