import type { Aviso } from "@/logica/avisos";
import type { Permiso } from "./avisador";

/**
 * En el navegador, que solo se usa para probar la app, los avisos quedan
 * anotados en vez de mandarse.
 */
const anotados = globalThis as { __avisos?: Aviso[]; __prueba?: boolean };

export const verPermiso = async (): Promise<Permiso> => ({ dado: typeof Notification !== "undefined" && Notification.permission === "granted", sePuedePedir: typeof Notification !== "undefined" && Notification.permission === "default" });
export async function pedirPermiso(): Promise<Permiso> {
  if (typeof Notification !== "undefined") await Notification.requestPermission();
  return verPermiso();
}
export async function programar(avisos: Aviso[]): Promise<void> {
  anotados.__avisos = avisos;
}
export async function mandarPrueba(): Promise<void> {
  anotados.__prueba = true;
}
export function useAvisoTocado(_alTocar: () => void) {}
