"use client";

import { usarBaseAgro, type DatosBase } from "@/lib/agronomy/base";
import type { DatosContenido } from "@/lib/agronomy/contenido-tipos";
import type { DatosFertilizacion } from "@/lib/agronomy/fertilizacion-tipos";
import type { DatosAptitud } from "@/lib/agronomy/aptitud-comuna-tipos";
import { vigente } from "@/lib/agronomy/vigente";

/**
 * Pone en el navegador los datos de la base que vio el servidor.
 *
 * Solo llega lo que difiere de las copias generadas que ya trae el bundle
 * (normalmente nada). Se aplica durante el render y antes de los hijos, para
 * que todo componente lea ya los datos vigentes; todo es idempotente.
 *
 * No importa contenido.ts ni fertilizacion.ts: este proveedor está en el
 * layout raíz y sus imports viajan a todas las páginas, y esas copias pesan
 * cientos de KB. Lo recibido queda en vigente.ts, que no las carga.
 */
export function BaseAgro({
  datos,
  firma,
  contenido,
  fertilizacion,
  aptitud,
  children,
}: {
  datos: DatosBase | null;
  firma: string | null;
  contenido: DatosContenido;
  fertilizacion: { datos: DatosFertilizacion; firma: string } | null;
  aptitud: { datos: DatosAptitud; firma: string } | null;
  children: React.ReactNode;
}) {
  if (datos && firma) usarBaseAgro(datos, firma);
  vigente.agregarContenido(contenido);
  vigente.fijarFertilizacion(fertilizacion?.datos, fertilizacion?.firma);
  vigente.fijarAptitud(aptitud?.datos, aptitud?.firma);
  return children;
}
