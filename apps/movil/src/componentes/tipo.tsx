import type { Labor } from "@contrato";
import { Droplets, Search, Sprout, StickyNote, type LucideIcon } from "@/componentes/iconos";
import type { NombreColor } from "@/tema";

/** Ícono y color de cada tipo de labor. El mismo en toda la app. */
export const TIPO: Record<Labor["tipo"], { Icono: LucideIcon; tinta: NombreColor; suave: NombreColor }> = {
  riego: { Icono: Droplets, tinta: "agua", suave: "agua-suave" },
  nutricion: { Icono: Sprout, tinta: "abono", suave: "abono-suave" },
  sanidad: { Icono: Search, tinta: "revisar", suave: "revisar-suave" },
  personalizada: { Icono: StickyNote, tinta: "propia", suave: "propia-suave" },
};
