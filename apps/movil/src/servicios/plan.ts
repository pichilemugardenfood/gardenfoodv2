import { useQuery } from "@tanstack/react-query";
import { ErrorApp } from "./semana";
import { useSesion } from "./sesion";
import { supabase } from "./supabase";

export interface Plan { clave: string; nombre: string; paraQuien: string; tipos: number | null; soloFaciles: boolean; huertos: number | null; incluye: string[] }
export interface MiPlan {
  clave: string;
  /** Tipos de árbol que permite hoy, con la campaña ya sumada; null = todos. */
  tipos: number | null;
  yemaCompleto: boolean;
  /** Huertos que permite; null = todos. */
  huertos: number | null;
  elegidas: string[];
  planes: Plan[];
}

/** Qué puede hacer la persona lo calcula la base (`gf_mi_acceso`); aquí solo se muestra. */
async function leerPlan(): Promise<MiPlan> {
  const [acceso, planes, elegidas] = await Promise.all([
    supabase.rpc("gf_mi_acceso"),
    supabase.from("gf_planes").select("clave, nombre, para_quien, limite_especies, limite_huertos, especies, incluye").eq("publico", true).order("orden"),
    supabase.from("gf_especies_elegidas").select("especie").order("created_at"),
  ]);
  const a = (Array.isArray(acceso.data) ? acceso.data[0] : acceso.data) as { plan: string; limite_especies: number | null; limite_huertos: number | null; yema_completo: boolean } | null;
  if (acceso.error || planes.error || elegidas.error || !a) throw new ErrorApp("No pudimos traer tu plan. Revisa tu conexión y vuelve a intentar.");
  return {
    clave: a.plan, tipos: a.limite_especies, yemaCompleto: a.yema_completo, huertos: a.limite_huertos,
    elegidas: elegidas.data.map((f) => f.especie as string),
    planes: planes.data.map((p) => ({ clave: p.clave, nombre: p.nombre, paraQuien: p.para_quien, tipos: p.limite_especies, soloFaciles: p.especies === "faciles", huertos: p.limite_huertos, incluye: p.incluye ?? [] })),
  };
}

export function usePlan() {
  const { sesion } = useSesion();
  return useQuery({ queryKey: ["plan", sesion.userId], queryFn: leerPlan, enabled: sesion.estado === "cuenta", staleTime: 60_000, retry: 1 });
}

export const nombreDelPlan = (p: MiPlan) => (p.clave === "admin" ? "Administrador" : (p.planes.find((x) => x.clave === p.clave)?.nombre ?? "Gratis"));
