"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/**
 * Lo que se muestra al llegar al cupo de árboles del plan. Ofrece las dos
 * salidas: ver los planes o cambiar uno de los árboles que ya están.
 */
export function LimiteArboles({
  abierto,
  limite,
  alCerrar,
  alReemplazar,
}: {
  abierto: boolean;
  /** Cupo de árboles del plan; null mientras no se conoce. */
  limite: number | null;
  alCerrar: () => void;
  alReemplazar: () => void;
}) {
  const cupo = limite === null ? "los árboles" : limite === 1 ? "1 árbol" : `${limite} árboles`;
  return (
    <Dialog open={abierto} onOpenChange={(abrir) => (abrir ? null : alCerrar())}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg leading-tight">Tu plan llega hasta {cupo}</DialogTitle>
          <DialogDescription className="pt-1 text-[15px] leading-relaxed text-foreground/80">
            Para agregar otro puedes pasar a un plan con más cupo, o cambiar uno de los que ya tienes en el mapa.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" className="min-h-11" onClick={alReemplazar}>
            Cambiar un árbol
          </Button>
          <Button className="min-h-11" render={<Link href="/pricing" />}>
            Ver planes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
