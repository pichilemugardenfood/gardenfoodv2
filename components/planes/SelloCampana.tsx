import { CalendarClock } from "lucide-react";

import { fechaEnPalabras } from "@/lib/planes/logica";
import type { Campana } from "@/lib/planes/tipos";
import { cn } from "@/lib/utils";

/** Hasta cuándo dura la campaña, en palabras. */
export function plazoDeCampana(campana: Pick<Campana, "hasta">): string {
  return campana.hasta ? `hasta el ${fechaEnPalabras(campana.hasta)}` : "por tiempo limitado";
}

/**
 * La marca de «esto es de la campaña»: va junto a todo lo que existe solo
 * mientras la campaña está vigente, para que no parezca parte fija del plan.
 */
export function SelloCampana({ campana, className }: { campana: Pick<Campana, "nombre" | "hasta">; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 text-[13px] leading-none font-semibold text-primary-foreground",
        className,
      )}
    >
      <CalendarClock className="size-3.5 shrink-0" aria-hidden />
      Campaña · {plazoDeCampana(campana)}
    </span>
  );
}
