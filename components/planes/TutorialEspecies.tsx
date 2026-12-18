"use client";

import Link from "next/link";
import { BookOpen, Lock, MousePointerClick, Sprout, Trees } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/**
 * Se muestra la primera vez que alguien con cupo de especies va a plantar:
 * explica que las especies se eligen en el selector, que quedan fijas y qué
 * pasa al completar el cupo. Se puede volver a abrir desde «¿Cómo funciona?».
 */
export function TutorialEspecies({
  abierto,
  limite,
  soloFaciles = false,
  elegidas,
  plan,
  alCerrar,
  alEntender,
}: {
  abierto: boolean;
  limite: number;
  /** Su plan solo admite especies de dificultad «Fácil». */
  soloFaciles?: boolean;
  /** Nombres de las especies que ya eligió. */
  elegidas: string[];
  /** Nombre visible del plan. */
  plan: string;
  alCerrar: () => void;
  alEntender: () => void;
}) {
  const quedan = Math.max(0, limite - elegidas.length);
  const pasos = [
    {
      icono: MousePointerClick,
      texto: (
        <>
          En el selector <strong>«Para plantar»</strong> eliges la especie y tocas tu terreno. Al plantar el primer árbol de una
          especie, queda elegida.
        </>
      ),
    },
    {
      icono: Sprout,
      texto: (
        <>
          Solo puedes elegir especies {soloFaciles ? <strong>fáciles</strong> : null}{soloFaciles ? " que sean " : ""}
          <strong>recomendadas</strong> o <strong>con riesgo</strong> para tu zona. Las no recomendadas no se pueden plantar.
          {soloFaciles ? " Las moderadas y avanzadas (cerezo, damasco, manzano, palto…) se abren desde el plan Intermedio." : ""}
        </>
      ),
    },
    {
      icono: Lock,
      texto: (
        <>
          Las especies elegidas <strong>quedan fijas</strong>: borrar sus árboles no libera el cupo. Al completar las {limite}, el
          resto se bloquea en el huerto, en Aptas para mi zona y en la Biblioteca.
        </>
      ),
    },
    {
      icono: Trees,
      texto: <>De tus especies puedes plantar todos los árboles que quieras.</>,
    },
  ];

  return (
    <Dialog open={abierto} onOpenChange={(abrir) => (abrir ? null : alCerrar())}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg leading-tight">
            Tu plan {plan} incluye {limite} {limite === 1 ? "especie" : "especies"}
            {soloFaciles ? (limite === 1 ? " fácil" : " fáciles") : ""} a elección
          </DialogTitle>
          <DialogDescription className="pt-1 text-[15px] leading-relaxed text-foreground/80">
            {elegidas.length === 0
              ? "Elige con calma: son las que vas a cuidar y seguir en la app."
              : `Ya elegiste ${elegidas.join(", ")}. Te ${quedan === 1 ? "queda 1" : `quedan ${quedan}`} por elegir.`}
          </DialogDescription>
        </DialogHeader>
        <ol className="flex flex-col gap-3">
          {pasos.map(({ icono: Icono, texto }, i) => (
            <li key={i} className="flex items-start gap-3 text-[14px] leading-relaxed">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icono className="size-4" aria-hidden />
              </span>
              <span className="pt-1">{texto}</span>
            </li>
          ))}
        </ol>
        <p className="flex items-start gap-2 rounded-xl bg-muted px-3 py-2 text-[13px] leading-relaxed text-muted-foreground">
          <BookOpen className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          Antes de completar tu cupo puedes leer las fichas de todas las especies {soloFaciles ? "fáciles " : ""}para decidir.
        </p>
        <DialogFooter>
          <Button variant="outline" className="min-h-11" render={<Link href="/pricing" />}>
            Ver planes
          </Button>
          <Button className="min-h-11" onClick={alEntender}>
            Entendido, a elegir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
