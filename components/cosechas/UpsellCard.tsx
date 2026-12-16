import Link from "next/link";
import { Lock } from "lucide-react";

import { AnotarmeFundador } from "@/components/planes/AnotarmeFundador";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import type { OrigenFundador } from "@/lib/planes/origenes";
import type { PlanDePago } from "@/lib/planes/tipos";

/**
 * Lo que aparece en lugar de una función que el plan no incluye. Mientras los
 * pagos no abren y hay campaña con cupos, el botón anota a la persona como
 * fundadora del plan Full; si no, lleva a Planes.
 */
export function UpsellCard({
  titulo,
  descripcion,
  origen,
}: {
  titulo: string;
  descripcion: string;
  /** El plan más bajo que incluye esto (informativo: el precio fundador es solo de Full). */
  plan?: PlanDePago;
  origen: OrigenFundador;
}) {
  return (
    <Card className="flex h-full flex-col items-center justify-center gap-3 border-dashed px-6 py-8 text-center">
      <span className="inline-flex size-10 items-center justify-center rounded-full bg-muted text-foreground">
        <Lock className="size-5" aria-hidden />
      </span>
      <CardTitle className="text-base leading-tight">{titulo}</CardTitle>
      <CardDescription className="max-w-xs text-[13px] leading-relaxed">{descripcion}</CardDescription>
      <AnotarmeFundador origen={origen} />
      <Link href="/pricing" className="inline-flex min-h-11 items-center text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground">
        Comparar los planes
      </Link>
    </Card>
  );
}
