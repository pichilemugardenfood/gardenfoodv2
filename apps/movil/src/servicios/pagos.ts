import type { PlanesMovil } from "@contrato";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ErrorApp, pedirApi, refrescarTodo } from "./semana";
import { useSesion } from "./sesion";

/**
 * Contratar con Mercado Pago desde la app. Apagado salvo que se pida al
 * compilar: Apple y Google exigen que lo digital que se vende dentro de una app
 * de sus tiendas se cobre con el sistema de ellos. La versión que se reparte
 * directo (la APK) sí puede.
 */
export const PAGOS_EN_APP = process.env.EXPO_PUBLIC_PAGOS === "mercadopago";

export type Periodo = "mensual" | "anual";

/** Lo que puede contratar, con el precio que se le va a cobrar, y lo que paga hoy. */
export function useCobros() {
  const { sesion } = useSesion();
  return useQuery({
    queryKey: ["cobros", sesion.userId],
    queryFn: () => pedirApi<PlanesMovil>("planes"),
    enabled: sesion.estado === "cuenta",
    // Un precio viejo es peor que esperar.
    staleTime: 0,
    retry: 1,
  });
}

/** Prepara el cobro y devuelve la página de Mercado Pago donde se paga. */
export function useContratar() {
  const cliente = useQueryClient();
  return useMutation({
    networkMode: "always",
    mutationFn: async ({ plan, periodo, monto }: { plan: string; periodo: Periodo; monto: number }): Promise<string> => {
      const r = await pedirApi<{ url?: string; amount?: number }>("payments/subscribe", {
        // Crear el cobro pasa por Mercado Pago: se le da más tiempo.
        cuerpo: { tier: plan, interval: periodo === "anual" ? "yearly" : "monthly", aceptoTerminos: true, desde: "app" }, espera: 30_000,
        siFalla: "No pudimos abrir el pago. Vuelve a intentar en un rato.",
      });
      // Se paga lo que se leyó en pantalla, ni un peso más.
      if (r.amount !== monto) {
        void cliente.invalidateQueries({ queryKey: ["cobros"] });
        throw new ErrorApp("El precio cambió recién. Revísalo y vuelve a tocar el botón.");
      }
      if (!r.url || !/^https:\/\/([\w-]+\.)*mercadopago\.(cl|com)\//.test(r.url)) throw new ErrorApp("No pudimos abrir el pago. Vuelve a intentar en un rato.");
      return r.url;
    },
  });
}

const VECES = 5;

/** Pregunta un rato por el pago recién hecho: Mercado Pago puede tardar en avisar. */
export function usePagoRecien() {
  const { sesion } = useSesion();
  const cliente = useQueryClient();
  const clave = ["pago", sesion.userId];
  const q = useQuery({
    queryKey: clave,
    enabled: sesion.estado === "cuenta",
    gcTime: 0,
    staleTime: 0,
    retry: false,
    queryFn: async () => {
      const r = await pedirApi<{ grantsAccess: boolean; plan: string }>("payments/subscribe/status", { cuerpo: {}, espera: 20_000 });
      if (r.grantsAccess) await Promise.all([refrescarTodo(cliente), cliente.invalidateQueries({ queryKey: ["cobros"] })]);
      return { listo: r.grantsAccess, plan: r.plan, vez: (cliente.getQueryData<{ vez: number }>(clave)?.vez ?? 0) + 1 };
    },
    refetchInterval: ({ state }) => (state.data?.listo || (state.data?.vez ?? 0) + state.errorUpdateCount >= VECES ? false : 2500),
  });
  return { ...q, listo: q.data?.listo ?? false, seSigueMirando: (q.data?.vez ?? 0) + q.errorUpdateCount < VECES };
}

export function useCancelarPlan() {
  const cliente = useQueryClient();
  return useMutation({
    networkMode: "always",
    mutationFn: () => pedirApi<{ ok: true; hasta: string | null }>("payments/subscribe/cancel", { cuerpo: {}, espera: 30_000, siFalla: "Mercado Pago no respondió y tu plan sigue igual. Vuelve a intentar en unos minutos." }),
    onSettled: () => Promise.all([refrescarTodo(cliente), cliente.invalidateQueries({ queryKey: ["cobros"] })]),
  });
}
