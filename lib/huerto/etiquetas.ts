import type { TipoTarea } from "@/types";

/** Nombre visible de cada tipo de tarea. Vale en el servidor y en el navegador. */
export const ETIQUETA_TIPO: Record<TipoTarea, string> = {
  riego: "Riego",
  nutricion: "Nutrición",
  sanidad: "Sanidad",
  personalizada: "Personalizada",
};
