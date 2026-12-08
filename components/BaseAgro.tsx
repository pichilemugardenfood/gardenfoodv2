"use client";

import { usarBaseAgro, type DatosBase } from "@/lib/agronomy/base";

/**
 * Pone en el navegador los datos de la base que vio el servidor.
 *
 * Solo llegan datos cuando difieren de la copia generada (si son iguales, el
 * layout manda null y no se agrega nada al HTML). Se aplican durante el render
 * y antes de los hijos, para que todo componente lea ya los datos vigentes;
 * `usarBaseAgro` es idempotente, así que repetirlo no tiene efecto.
 */
export function BaseAgro({
  datos,
  firma,
  children,
}: {
  datos: DatosBase | null;
  firma: string | null;
  children: React.ReactNode;
}) {
  if (datos && firma) usarBaseAgro(datos, firma);
  return children;
}
