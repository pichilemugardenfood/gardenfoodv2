"use client";

import { AnotarmeFundador } from "@/components/planes/AnotarmeFundador";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/**
 * Lo que se muestra al querer plantar una especie nueva con el cupo de
 * especies completo. Los árboles no tienen tope: de las especies ya elegidas
 * puede seguir plantando.
 */
export function LimiteEspecies({
  abierto,
  limite,
  elegidas,
  alCerrar,
}: {
  abierto: boolean;
  limite: number | null;
  /** Nombres de las especies que ya eligió. */
  elegidas: string[];
  alCerrar: () => void;
}) {
  const cupo = limite === null ? "todas sus especies" : limite === 1 ? "1 especie" : `${limite} especies`;
  return (
    <Dialog open={abierto} onOpenChange={(abrir) => (abrir ? null : alCerrar())}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg leading-tight">Ya elegiste las {cupo} de tu plan</DialogTitle>
          <DialogDescription className="pt-1 text-[15px] leading-relaxed text-foreground/80">
            {elegidas.length > 0 ? `Tus especies: ${elegidas.join(", ")}. ` : ""}
            De ellas puedes plantar todos los árboles que quieras. Para sumar otra especie, pasa a un plan mayor.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" className="min-h-11" onClick={alCerrar}>
            Seguir con mis especies
          </Button>
          <AnotarmeFundador origen="limite_especies" />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
