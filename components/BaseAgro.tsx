"use client";

import { usarBaseAgro, type DatosBase } from "@/lib/agronomy/base";
import { usarContenido } from "@/lib/agronomy/contenido";
import type { DatosContenido } from "@/lib/agronomy/contenido-tipos";

/**
 * Pone en el navegador los datos de la base que vio el servidor.
 *
 * Solo llega lo que difiere de las copias generadas que ya trae el bundle
 * (normalmente nada). Se aplica durante el render y antes de los hijos, para
 * que todo componente lea ya los datos vigentes; ambas funciones son
 * idempotentes, así que repetirlas no tiene efecto.
 */
export function BaseAgro({
  datos,
  firma,
  contenido,
  children,
}: {
  datos: DatosBase | null;
  firma: string | null;
  contenido: DatosContenido;
  children: React.ReactNode;
}) {
  if (datos && firma) usarBaseAgro(datos, firma);
  usarContenido(contenido);
  return children;
}
