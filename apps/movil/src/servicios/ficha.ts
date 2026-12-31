import type { FichaMovil } from "@contrato";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { hoyEnChile } from "@/logica/fechas";
import { ErrorApp, pedirApi } from "./semana";
import { useSesion } from "./sesion";
import { supabase } from "./supabase";

/** Las fichas del huerto de ejemplo, para mirar sin cuenta. Se cargan solo si se abren. */
async function fichaDeEjemplo(especie: string): Promise<FichaMovil> {
  const fichas = (await import("@/datos/ejemplo-fichas.json")).default as unknown as Record<string, FichaMovil>;
  if (!fichas[especie]) throw new ErrorApp("Esta ficha se ve con tu cuenta.", false);
  return { ...fichas[especie], mes: Number(hoyEnChile().slice(5, 7)) };
}

/** La ficha completa de una especie, calculada para el huerto donde está. Queda guardada para verla sin señal. */
export function useFicha(especie: string, huerto: string | null) {
  const { sesion } = useSesion();
  const deEjemplo = sesion.estado === "ejemplo";
  return useQuery({
    queryKey: ["ficha", sesion.userId ?? "ejemplo", especie, huerto],
    queryFn: () => (deEjemplo ? fichaDeEjemplo(especie) : pedirApi<FichaMovil>(`ficha?especie=${encodeURIComponent(especie)}${huerto ? `&huerto=${huerto}` : ""}`)),
    enabled: deEjemplo || sesion.estado === "cuenta",
    networkMode: deEjemplo ? "always" : "online",
    // Cambia con el mes, el suelo o el plan: una hora basta.
    staleTime: 3_600_000,
    retry: (n, e) => n < 1 && !(e instanceof ErrorApp && !e.reintentable),
  });
}

export type Suelo = "G" | "MG" | "M" | "F";

/** Los suelos de `dim_suelos`, dichos como se sienten en la mano. */
export const SUELOS: { id: Suelo; nombre: string; seSiente: string; color: string }[] = [
  { id: "G", nombre: "Arenosa", seSiente: "Se desarma sola. No se junta en la mano.", color: "#d9b382" },
  { id: "MG", nombre: "Algo arenosa", seSiente: "Se hace bola, pero raspa.", color: "#be8a50" },
  { id: "M", nombre: "Normal", seSiente: "Se amasa un poco. No raspa ni se pega.", color: "#8a5a33" },
  { id: "F", nombre: "Greda", seSiente: "Se pega y se amasa como plasticina.", color: "#5e3a2a" },
];

export function useGuardarSuelo() {
  const cliente = useQueryClient();
  const { sesion } = useSesion();
  return useMutation({
    networkMode: "always",
    mutationFn: async (suelo: Suelo) => {
      if (!sesion.userId) throw new ErrorApp("Entra con tu cuenta para guardar tu tierra.", false);
      const { data, error } = await supabase.from("perfiles").update({ tipo_suelo: suelo, suelo_origen: "manual", suelo_at: new Date().toISOString() }).eq("id", sesion.userId).select("id");
      if (error) throw new ErrorApp("No se pudo guardar. Revisa tu conexión y vuelve a intentar.");
      if (data.length === 0) throw new ErrorApp("Primero elige tu comuna, en Yo.", false);
    },
    onSuccess: () => Promise.all(["ficha", "semana"].map((k) => cliente.invalidateQueries({ queryKey: [k] }))),
  });
}
