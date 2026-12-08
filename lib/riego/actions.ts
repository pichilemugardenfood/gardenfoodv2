"use server";

import { unstable_cache } from "next/cache";
import { repararFila } from "@/lib/texto/mojibake";
import { createClient as createAnonClient } from "@supabase/supabase-js";

/**
 * Cliente sin cookies para usar dentro de `unstable_cache` (ahí no se puede
 * leer headers/cookies). Solo lectura pública: las tablas maestras del Excel
 * (dim_* y fact_riego_*) tienen policy de SELECT para anon/authenticated.
 */
function createPublicClient() {
  return createAnonClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

/** Filas tal cual vienen de la Base de Datos Técnica GARDENFOOD (migración 0032). */
export interface RiegoMensualRow {
  especie: string;
  mes: number;
  etapa: string;
  diasMin: number;
  diasMax: number;
  litrosMin: number;
  litrosMax: number;
  reposo: number;
}

export interface RiegoEtapaRow {
  especie: string;
  codigo: string;
  etapaPrograma: string;
  mesesOriginales: string;
  coincideExacta: boolean;
  diasMin: number;
  diasMax: number;
  litrosMin: number;
  litrosMax: number;
}

export interface RiegoSueloRow {
  clave: string;
  nombre: string;
  tecnico: string;
  aguaMinMm: number;
  aguaMaxMm: number;
  factor: number;
  manejo: string;
}

export interface RiegoZonaRow {
  clave: string;
  nombre: string;
  dondeQueda: string;
  etoVerano: string;
  factorClima: number;
  desfase: number;
  significado: string;
}

export interface RiegoEdadRow {
  n: number;
  nombre: string;
  factorLitros: number;
  factorDias: number;
}

export interface RiegoHumedadRow {
  nivel: number;
  nombre: string;
  pctMin: number;
  pctMax: number;
  factorRiego: number;
  factorControl: number;
  significado: string;
}

export interface RiegoEspecieRow {
  especie: string;
  excelNombre: string;
  nombreCientifico: string;
  grupo: string;
  mantencionL: number;
  suelo: string;
  ph: string;
  copaRefM: number;
}

export interface RiegoBasePayload {
  mensual: RiegoMensualRow[];
  etapas: RiegoEtapaRow[];
  suelos: RiegoSueloRow[];
  zonas: RiegoZonaRow[];
  edades: RiegoEdadRow[];
  niveles: RiegoHumedadRow[];
  especie: RiegoEspecieRow | null;
}

const N = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Tablas compartidas (idénticas para las 30 especies). Dato de referencia
 * casi estático: caché de 7 días con tag `riego-base` (revalidar manual si
 * se re-seedea). Así 10 fichas abiertas no pegan 10 veces a Postgres por
 * lo mismo.
 */
export const getRiegoTablas = unstable_cache(
  async (): Promise<Pick<RiegoBasePayload, "suelos" | "zonas" | "edades" | "niveles">> => {
    const supabase = createPublicClient();
    const [suelos, zonas, edades, niveles] = await Promise.all([
      supabase.from("dim_suelos").select("suelo_id, suelo, nombres_usda, agua_min_mm_m, agua_max_mm_m, factor_suelo, como_manejarlo").order("suelo_id"),
      supabase.from("dim_zonas_riego").select("zona_riego_id, zona_riego, donde_queda, eto_verano_mm_dia, factor_clima, desfase_meses, que_significa").order("zona_riego_id"),
      supabase.from("dim_edad").select("edad_n, edad, factor_litros, factor_dias").order("edad_n"),
      supabase.from("dim_humedad").select("humedad_n, nivel, pct_min, pct_max, factor_riego, factor_control, que_significa").order("humedad_n"),
    ]);
    return {
      suelos: (suelos.data ?? []).map(repararFila).map((r) => ({
        clave: r.suelo_id as string,
        nombre: r.suelo as string,
        tecnico: r.nombres_usda as string,
        aguaMinMm: N(r.agua_min_mm_m),
        aguaMaxMm: N(r.agua_max_mm_m),
        factor: N(r.factor_suelo, 1),
        manejo: r.como_manejarlo as string,
      })),
      zonas: (zonas.data ?? []).map(repararFila).map((r) => ({
        clave: r.zona_riego_id as string,
        nombre: r.zona_riego as string,
        dondeQueda: r.donde_queda as string,
        etoVerano: r.eto_verano_mm_dia as string,
        factorClima: N(r.factor_clima, 1),
        desfase: N(r.desfase_meses),
        significado: r.que_significa as string,
      })),
      edades: (edades.data ?? []).map(repararFila).map((r) => ({
        n: N(r.edad_n),
        nombre: r.edad as string,
        factorLitros: N(r.factor_litros, 1),
        factorDias: N(r.factor_dias, 1),
      })),
      niveles: (niveles.data ?? []).map(repararFila).map((r) => ({
        nivel: N(r.humedad_n),
        nombre: r.nivel as string,
        pctMin: N(r.pct_min),
        pctMax: N(r.pct_max),
        factorRiego: N(r.factor_riego),
        factorControl: N(r.factor_control),
        significado: r.que_significa as string,
      })),
    };
  },
  ["riego-tablas-v3"],
  { revalidate: 604800, tags: ["riego-base"] },
);

/**
 * Base de riego de una especie directo desde las tablas maestras del Excel
 * (fact_riego_mes, fact_riego_etapa, dim_especies). Antes se leía de las vistas
 * gf_riego_*, que renombraban columnas y además marcaban todas las etapas
 * como aproximadas, cuando el Excel dice que 189 de 210 coinciden. Sin estos datos no se calcula nada: la app no
 * inventa volúmenes ni frecuencias.
 */
export async function getRiegoBase(dbKey: string): Promise<RiegoBasePayload | null> {
  const [tablas, propias] = await Promise.all([
    getRiegoTablas(),
    getRiegoEspecie(dbKey),
  ]);
  if (!propias) return null;
  return { ...tablas, ...propias };
}

/** Filas propias de la especie (12 mensual + 7 etapas + ficha), también cacheadas. */
const getRiegoEspecie = unstable_cache(
  async (
    dbKey: string,
  ): Promise<Pick<RiegoBasePayload, "mensual" | "etapas" | "especie"> | null> => {
    const supabase = createPublicClient();
    // La especie se identifica por su clave de app (alias_riego); los hechos
    // del Excel cuelgan de especie_id.
    const { data: ficha } = await supabase
      .from("dim_especies")
      .select("especie_id, alias_riego, nombre_en_excel_riego, nombre_cientifico, grupo, riego_mantencion_l, suelo_preferido, ph_ideal, copa_ref_m")
      .eq("alias_riego", dbKey)
      .maybeSingle();
    if (!ficha) return null;
    const [mensual, etapas] = await Promise.all([
      supabase.from("fact_riego_mes").select("mes_n, etapa, dias_min, dias_max, litros_min, litros_max, reposo").eq("especie_id", ficha.especie_id).order("mes_n"),
      supabase.from("fact_riego_etapa").select("codigo_etapa, etapa, meses_originales, coincide_exacto, dias_min, dias_max, litros_min, litros_max").eq("especie_id", ficha.especie_id).order("codigo_etapa"),
    ]);

    if (mensual.error || !mensual.data?.length) return null;
    const especie = { data: ficha };
    return {
      mensual: mensual.data.map(repararFila).map((r) => ({
        especie: dbKey,
        mes: N(r.mes_n),
        etapa: r.etapa as string,
        diasMin: N(r.dias_min),
        diasMax: N(r.dias_max),
        litrosMin: N(r.litros_min),
        litrosMax: N(r.litros_max),
        reposo: r.reposo ? 1 : 0,
      })),
      etapas: (etapas.data ?? []).map(repararFila).map((r) => ({
        especie: dbKey,
        codigo: r.codigo_etapa as string,
        etapaPrograma: r.etapa as string,
        mesesOriginales: r.meses_originales as string,
        coincideExacta: /^s[ií]/i.test(String(r.coincide_exacto ?? "")),
        diasMin: N(r.dias_min),
        diasMax: N(r.dias_max),
        litrosMin: N(r.litros_min),
        litrosMax: N(r.litros_max),
      })),
      especie: especie.data
        ? {
            especie: dbKey,
            excelNombre: especie.data.nombre_en_excel_riego as string,
            nombreCientifico: especie.data.nombre_cientifico as string,
            grupo: especie.data.grupo as string,
            mantencionL: N(especie.data.riego_mantencion_l),
            suelo: especie.data.suelo_preferido as string,
            ph: especie.data.ph_ideal as string,
            copaRefM: N(especie.data.copa_ref_m, 2),
          }
        : null,
    };
  },
  ["riego-especie-v3"],
  { revalidate: 604800, tags: ["riego-base"] },
);
