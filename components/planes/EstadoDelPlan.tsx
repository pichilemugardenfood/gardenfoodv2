import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { AnotarmeFundador } from "@/components/planes/AnotarmeFundador";
import { SelloCampana } from "@/components/planes/SelloCampana";
import { NOMBRE_PLAN, textoDescuento } from "@/lib/planes/logica";
import type { Acceso, Campana, Fundador } from "@/lib/planes/tipos";
import { cn } from "@/lib/utils";

/**
 * Cuánto del cupo de árboles lleva usado la persona y, si hay una campaña
 * vigente que le sube el cupo, la invitación a la lista fundador. No aparece
 * en los planes sin límite de árboles.
 */
export function EstadoDelPlan({
  acceso,
  arboles,
  campana,
  fundador,
}: {
  acceso: Acceso;
  arboles: number;
  campana: Campana | null;
  fundador: Fundador | null;
}) {
  if (acceso.limiteArboles === null) return null;
  const enCampana = campana !== null && acceso.campanaId === campana.id;
  const lleno = arboles >= acceso.limiteArboles;

  return (
    <section
      aria-label="Tu plan"
      className={cn(
        "flex flex-col gap-3 rounded-[1.65rem] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5",
        enCampana ? "border border-primary/35 bg-primary/5" : "bg-stage",
      )}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        {enCampana ? <SelloCampana campana={campana} /> : null}
        <p className="text-[15px] font-semibold">
          Plan {NOMBRE_PLAN[acceso.plan] ?? acceso.plan}
          <span className="font-normal text-muted-foreground tabular-nums">
            {" "}
            · {Math.min(arboles, acceso.limiteArboles)} de {acceso.limiteArboles} {acceso.limiteArboles === 1 ? "árbol" : "árboles"}
          </span>
        </p>
        <p className="max-w-[64ch] text-sm leading-relaxed text-pretty text-muted-foreground">
          {enCampana
            ? fundador
              ? `${campana.nombre}: tu plan sube a ${campana.arbolesGratis} árboles mientras dure, y conservas los que agregues. Estás en la lista fundador, con ${textoDescuento(fundador.descuentoPct, fundador.descuentoMeses)} cuando abran los planes pagados.`
              : `${campana.nombre}: tu plan sube a ${campana.arbolesGratis} árboles mientras dure, y conservas los que agregues. Anótate en la lista fundador y tendrás ${textoDescuento(campana.descuentoPct, campana.descuentoMeses)} cuando abran los planes pagados.`
            : lleno
              ? "Llegaste al cupo de tu plan. Con un plan mayor agregas más árboles."
              : "Puedes agregar más árboles en el mapa hasta llegar al cupo de tu plan."}
        </p>
      </div>
      {enCampana && !fundador ? (
        <AnotarmeFundador plan="basico" origen="huerto" variante="outline" className="shrink-0 self-start sm:self-auto" />
      ) : lleno ? (
        <Link href="/pricing" className={cn(buttonVariants({ variant: "outline" }), "min-h-11 shrink-0 self-start sm:self-auto")}>
          Ver planes
        </Link>
      ) : null}
    </section>
  );
}
