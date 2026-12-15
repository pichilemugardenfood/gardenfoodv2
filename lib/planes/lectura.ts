import "server-only";
import { unstable_cache } from "next/cache";
import { createClient as crearClientePublico, type SupabaseClient } from "@supabase/supabase-js";

import { ACCESO_MINIMO } from "./logica";
import type { Acceso, Campana, ClavePlan, Fundador, Plan, PlanDePago } from "./tipos";

/**
 * Planes, campaña y acceso, leídos de la base. Los planes y la campaña son
 * públicos y cambian poco: van con caché corta y se refrescan al tocar la
 * campaña desde el panel (etiqueta "planes").
 */
function publico() {
  return crearClientePublico(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}

type FilaPlan = {
  clave: string; orden: number; nombre: string; para_quien: string; de_pago: boolean;
  precio_mensual: number; precio_anual: number; limite_arboles: number | null; limite_huertos: number | null;
  especies: string; dias_calendario: number | null; logros_libres: number | null;
  analitica: boolean; anuncios: boolean; yema_completo: boolean; incluye: string[] | null; proximamente: string[] | null;
};

const aPlan = (f: FilaPlan): Plan => ({
  clave: f.clave as ClavePlan,
  orden: f.orden,
  nombre: f.nombre,
  paraQuien: f.para_quien,
  dePago: f.de_pago,
  precioMensual: f.precio_mensual,
  precioAnual: f.precio_anual,
  limiteArboles: f.limite_arboles,
  limiteHuertos: f.limite_huertos,
  especies: f.especies === "todas" ? "todas" : "faciles",
  diasCalendario: f.dias_calendario,
  logrosLibres: f.logros_libres,
  analitica: f.analitica,
  anuncios: f.anuncios,
  yemaCompleto: f.yema_completo,
  incluye: f.incluye ?? [],
  proximamente: f.proximamente ?? [],
});

const leerPlanesCacheado = unstable_cache(
  async (): Promise<Plan[]> => {
    const { data, error } = await publico().from("gf_planes").select("*").eq("publico", true).order("orden");
    if (error) throw new Error(`planes: ${error.message}`);
    return ((data ?? []) as FilaPlan[]).map(aPlan);
  },
  ["planes-v1"],
  { revalidate: 300, tags: ["planes"] },
);

/** Los planes que se ofrecen, en orden. Vacío si la base no responde. */
export async function leerPlanes(): Promise<Plan[]> {
  try {
    return await leerPlanesCacheado();
  } catch (e) {
    console.error("[planes]", e instanceof Error ? e.message : e);
    return [];
  }
}

type FilaCampana = {
  campana_id: string; nombre: string; desde: string; hasta: string | null; arboles_gratis: number;
  especies_todas: boolean; yema_completo: boolean; descuento_pct: number; descuento_meses: number; aviso?: string | null;
};

const leerCampanaCacheada = unstable_cache(
  async (): Promise<Campana | null> => {
    const { data, error } = await publico().from("v_campana_vigente").select("*").limit(1).maybeSingle();
    if (error) throw new Error(`campaña: ${error.message}`);
    if (!data) return null;
    const f = data as FilaCampana;
    return {
      id: f.campana_id,
      nombre: f.nombre,
      desde: f.desde,
      hasta: f.hasta,
      arbolesGratis: f.arboles_gratis,
      especiesTodas: f.especies_todas,
      yemaCompleto: f.yema_completo,
      descuentoPct: f.descuento_pct,
      descuentoMeses: f.descuento_meses,
      aviso: f.aviso?.trim() || null,
    };
  },
  ["campana-vigente-v2"],
  // Corta: la campaña también termina sola por fecha.
  { revalidate: 60, tags: ["planes"] },
);

/** La campaña vigente hoy, o null. Lo que se muestra; el cupo real lo decide la base. */
export async function leerCampanaVigente(): Promise<Campana | null> {
  try {
    return await leerCampanaCacheada();
  } catch (e) {
    console.error("[planes]", e instanceof Error ? e.message : e);
    return null;
  }
}

type FilaAcceso = {
  plan: string; limite_arboles: number | null; limite_huertos: number | null; especies: string;
  dias_calendario: number | null; logros_libres: number | null; analitica: boolean; anuncios: boolean;
  yema_completo: boolean; campana_id: string | null;
};

/**
 * Lo que puede hacer quien tiene la sesión. Si la base falla devuelve lo
 * mínimo: un error nunca abre funciones de pago.
 */
export async function leerAcceso(supabase: SupabaseClient): Promise<Acceso> {
  const { data, error } = await supabase.rpc("gf_mi_acceso");
  const f = (Array.isArray(data) ? data[0] : data) as FilaAcceso | null | undefined;
  if (error || !f) {
    console.error("[planes] acceso:", error?.message ?? "sin fila");
    return ACCESO_MINIMO;
  }
  return {
    plan: f.plan as ClavePlan,
    limiteArboles: f.limite_arboles,
    limiteHuertos: f.limite_huertos,
    especies: f.especies === "todas" ? "todas" : "faciles",
    diasCalendario: f.dias_calendario,
    logrosLibres: f.logros_libres,
    analitica: f.analitica,
    anuncios: f.anuncios,
    yemaCompleto: f.yema_completo,
    campanaId: f.campana_id,
  };
}

/** Si la persona ya está en la lista fundador, lo que se le prometió. */
export async function leerFundador(supabase: SupabaseClient, userId: string): Promise<Fundador | null> {
  const { data, error } = await supabase
    .from("gf_lista_fundador")
    .select("plan_interes, descuento_pct, descuento_meses, created_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) return null;
  return {
    planInteres: data.plan_interes as PlanDePago,
    descuentoPct: data.descuento_pct,
    descuentoMeses: data.descuento_meses,
    desde: data.created_at.slice(0, 10),
  };
}

/** Precio de lista de un plan y periodo, según la base. null si el plan no existe. */
export async function leerPrecios(): Promise<(plan: string, periodo: string) => number | null> {
  const planes = await leerPlanes();
  return (plan, periodo) => {
    const p = planes.find((x) => x.clave === plan && x.dePago);
    if (!p) return null;
    return periodo === "yearly" ? p.precioAnual : p.precioMensual;
  };
}
