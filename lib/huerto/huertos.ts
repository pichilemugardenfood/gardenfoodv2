"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { especieDelCatalogo } from "@/lib/agronomy/especieValida";
import { createClient } from "@/lib/supabase/server";
import { getPlanDe } from "@/lib/huerto/actions";
import {
  parseTerrenoFeature,
  terrenoAreaM2,
  terrenoCentro,
  type PuntoMapa,
  type TerrenoFeature,
} from "@/lib/huerto/terreno";
import { rechazoPorZona } from "@/lib/huerto/aptitud-servidor";
import { evaluarEspecieEnZona } from "@/lib/agronomy/aptitud";
import { comunasCercanas } from "@/lib/agronomy/centroides";
import { FREE_LIMITS, puedeAgregarArbol, puedeAgregarHuerto } from "@/lib/payments/plans";
import type { HuertoUpdate } from "@/lib/supabase/tipos";
import {
  PLANO_MAX_ARBOLES,
  disponerEnMatriz,
  expandirUnidades,
  puntoEnPoligono,
  posDesdeLatLng,
  type PosicionPlano,
} from "@/lib/huerto/plano";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

const NOMBRE_MAX = 60;

const NOMBRE_HUERTO = z
  .string()
  .trim()
  .min(1, "El nombre no puede estar vacío.")
  .max(NOMBRE_MAX, `El nombre puede tener hasta ${NOMBRE_MAX} caracteres.`);

export type HuertoGuardado = {
  id: string;
  nombre: string;
  feature: TerrenoFeature;
  superficieM2: number;
};

export type CrearHuertoResult =
  | { ok: true; huerto: HuertoGuardado }
  | { ok: false; error: string; limite?: true };

export type ActualizarHuertoResult =
  | { ok: true; nombre?: string; superficieM2?: number }
  | { ok: false; error: string };

export type EliminarHuertoResult = { ok: true } | { ok: false; error: string };

async function sincronizarSuperficiePerfil(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
) {
  const { data } = await supabase
    .from("gf_huertos")
    .select("superficie_m2")
    .eq("user_id", userId);
  const suma = (data ?? []).reduce(
    (acc, row) => acc + Number(row.superficie_m2 ?? 0),
    0,
  );
  const { error } = await supabase
    .from("perfiles")
    .update({ superficie_m2: Math.round(suma) })
    .eq("id", userId);
  return !error;
}

async function siguienteNombre(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<string> {
  const { count } = await supabase
    .from("gf_huertos")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  const total = count ?? 0;
  return total === 0 ? "Mi huerto" : `Huerto ${total + 1}`;
}

export async function crearHuerto(input: {
  nombre?: string;
  feature: unknown;
}): Promise<CrearHuertoResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "No autenticado." };

  const feature = parseTerrenoFeature(input.feature);
  if (!feature) {
    return { ok: false, error: "El polígono dibujado no es un terreno válido." };
  }

  const plan = await getPlanDe(supabase, user.id);
  const { count } = await supabase
    .from("gf_huertos")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);
  if (!puedeAgregarHuerto(count ?? 0, plan)) {
    return {
      ok: false,
      error: `Llegaste al límite de ${FREE_LIMITS.huertos} huerto del plan gratuito. Pásate a Huertero para delimitar todos tus huertos.`,
      limite: true,
    };
  }

  const nombreParsed = NOMBRE_HUERTO.safeParse(input.nombre ?? "");
  const nombre =
    nombreParsed.success ? nombreParsed.data : await siguienteNombre(supabase, user.id);
  const superficieM2 = Math.round(terrenoAreaM2(feature.geometry.coordinates));

  const { data, error } = await supabase
    .from("gf_huertos")
    .insert({ user_id: user.id, nombre, terreno_geojson: feature, superficie_m2: superficieM2 })
    .select("id")
    .single();

  if (error || !data) return { ok: false, error: "No se pudo guardar el huerto." };

  await sincronizarSuperficiePerfil(supabase, user.id);
  revalidatePath("/perfil");
  revalidatePath("/huerto");
  return {
    ok: true,
    huerto: { id: String(data.id), nombre, feature, superficieM2 },
  };
}

export async function actualizarHuerto(
  id: string,
  input: { nombre?: string; feature?: unknown },
): Promise<ActualizarHuertoResult> {
  await asegurarBaseAgro();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "No autenticado." };

  const patch: HuertoUpdate = {};

  if (input.nombre !== undefined) {
    const nombreParsed = NOMBRE_HUERTO.safeParse(input.nombre);
    if (!nombreParsed.success) {
      return {
        ok: false,
        error: nombreParsed.error.issues[0]?.message ?? "Nombre inválido.",
      };
    }
    patch.nombre = nombreParsed.data;
  }

  if (input.feature !== undefined) {
    const feature = parseTerrenoFeature(input.feature);
    if (!feature) {
      return { ok: false, error: "El polígono dibujado no es un terreno válido." };
    }
    patch.terreno_geojson = feature;
    patch.superficie_m2 = Math.round(terrenoAreaM2(feature.geometry.coordinates));
    // Si el huerto se redibujó lejos, la comuna fijada deja de ser vecina y se
    // descarta: vuelve a usarse la del centroide más cercano.
    const { data: actual } = await supabase
      .from("gf_huertos")
      .select("comuna")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    const fijada = (actual?.comuna as string | null) ?? null;
    if (fijada && !comunasCercanas(terrenoCentro(feature.geometry.coordinates), COMUNAS_VECINAS).includes(fijada)) {
      patch.comuna = null;
    }
  }

  if (Object.keys(patch).length === 0) return { ok: true };

  const { error } = await supabase
    .from("gf_huertos")
    .update(patch)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { ok: false, error: "No se pudo actualizar el huerto." };

  if (patch.superficie_m2 !== undefined) {
    await sincronizarSuperficiePerfil(supabase, user.id);
  }
  revalidatePath("/perfil");
  revalidatePath("/huerto");
  return {
    ok: true,
    nombre: patch.nombre as string | undefined,
    superficieM2: patch.superficie_m2 as number | undefined,
  };
}

/** Cuántas comunas vecinas se ofrecen para corregir la del huerto. */
const COMUNAS_VECINAS = 6;

export type FijarComunaHuertoResult =
  | { ok: true; comuna: string | null; especiesNoAptas: string[] }
  | { ok: false; error: string };

/**
 * Fija la comuna de un huerto (o la vuelve a automática con `null`).
 *
 * Solo se acepta una de las comunas vecinas a su polígono: corregir un borde
 * sí, pero no declarar el huerto de Pichilemu en Arica para plantar lo que en
 * Pichilemu no se da. Devuelve las especies ya plantadas en el huerto que no
 * son aptas en la comuna nueva, para avisarlas.
 */
export async function fijarComunaHuerto(id: string, comuna: string | null): Promise<FijarComunaHuertoResult> {
  await asegurarBaseAgro();
  const uuid = z.string().uuid().safeParse(id);
  if (!uuid.success) return { ok: false, error: "Huerto inválido." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "No autenticado." };

  const { data: huerto } = await supabase
    .from("gf_huertos")
    .select("terreno_geojson")
    .eq("id", uuid.data)
    .eq("user_id", user.id)
    .maybeSingle();
  const feature = parseTerrenoFeature(huerto?.terreno_geojson);
  if (!feature) return { ok: false, error: "Ese huerto no tiene un polígono válido en el mapa." };

  const vecinas = comunasCercanas(terrenoCentro(feature.geometry.coordinates), COMUNAS_VECINAS);
  const valor = comuna?.trim() ? comuna.trim() : null;
  if (valor && !vecinas.includes(valor)) {
    return { ok: false, error: "Elige una de las comunas cercanas al huerto dibujado." };
  }

  const { error } = await supabase
    .from("gf_huertos")
    .update({ comuna: valor })
    .eq("id", uuid.data)
    .eq("user_id", user.id);
  if (error) return { ok: false, error: "No se pudo guardar la comuna del huerto." };

  const { data: arboles } = await supabase
    .from("gf_arboles")
    .select("especie")
    .eq("user_id", user.id)
    .eq("huerto_id", uuid.data);
  const comunaEfectiva = valor ?? vecinas[0] ?? null;
  const especiesNoAptas = [...new Set((arboles ?? []).map((a) => a.especie as string))].filter(
    (e) => evaluarEspecieEnZona(e, comunaEfectiva).bloqueada,
  );

  revalidatePath("/huerto");
  revalidatePath("/recomendadas");
  return { ok: true, comuna: valor, especiesNoAptas };
}

export async function eliminarHuerto(id: string): Promise<EliminarHuertoResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "No autenticado." };

  const { error } = await supabase
    .from("gf_huertos")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { ok: false, error: "No se pudo eliminar el huerto." };

  await sincronizarSuperficiePerfil(supabase, user.id);
  revalidatePath("/perfil");
  revalidatePath("/huerto");
  return { ok: true };
}

export type SincronizarPlanoResult =
  | { ok: true; total: number; nuevas: number }
  | { ok: false; error: string };

export async function sincronizarPlanoHuerto(
  huertoId: string,
): Promise<SincronizarPlanoResult> {
  const uuid = z.string().uuid().safeParse(huertoId);
  if (!uuid.success) return { ok: false, error: "Huerto inválido." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "No autenticado." };

  const { data: huertoData } = await supabase
    .from("gf_huertos")
    .select("terreno_geojson, comuna")
    .eq("id", uuid.data)
    .eq("user_id", user.id)
    .maybeSingle();
  const feature = parseTerrenoFeature(huertoData?.terreno_geojson);
  if (!feature) {
    return { ok: false, error: "Ese huerto no tiene un polígono válido en el mapa." };
  }

  const { data: filas, error: errorSeleccion } = await supabase
    .from("gf_arboles")
    .select("id, especie, cantidad, fecha_plantacion, observaciones, huerto_id, pos_x, pos_y, updated_at")
    .eq("user_id", user.id)
    .or(`huerto_id.is.null,huerto_id.eq.${uuid.data}`);
  if (errorSeleccion) {
    return { ok: false, error: "No se pudo leer tu inventario de árboles." };
  }

  // Los árboles ya posicionados (agregados a mano en el mapa) se protegen:
  // la sincronización solo reemplaza filas sin posición.
  const posicionadas = (filas ?? []).filter(
    (fila) =>
      fila.huerto_id === uuid.data &&
      fila.pos_x !== null &&
      fila.pos_y !== null,
  );
  const aReemplazar = (filas ?? []).filter(
    (fila) =>
      !(
        fila.huerto_id === uuid.data &&
        fila.pos_x !== null &&
        fila.pos_y !== null
      ),
  );

  // Ubicar árboles sueltos dentro de este huerto es plantarlos en su zona: si
  // alguno no es apto ahí, no se ubica ninguno y se dice cuál.
  const centroHuerto = {
    ...terrenoCentro(feature.geometry.coordinates),
    comuna: (huertoData?.comuna as string | null) ?? null,
  };
  for (const especie of new Set(aReemplazar.map((f) => f.especie as string))) {
    const noApta = await rechazoPorZona(supabase, user.id, especie, { punto: centroHuerto });
    if (noApta) return { ok: false, error: noApta };
  }

  if (aReemplazar.length === 0 && posicionadas.length === 0) {
    return {
      ok: false,
      error: "No hay árboles para ubicar. Agrégalos tocando el mapa primero.",
    };
  }
  const cupo = PLANO_MAX_ARBOLES - posicionadas.length;
  const unidades = expandirUnidades(aReemplazar, cupo);
  if (unidades === null) {
    return {
      ok: false,
      error: `El plano admite hasta ${PLANO_MAX_ARBOLES} árboles y ya hay ${posicionadas.length} en el mapa. Reduce tu inventario o divide en más huertos.`,
    };
  }

  const ocupadas: PosicionPlano[] = posicionadas.map((fila) => ({
    x: Number(fila.pos_x),
    y: Number(fila.pos_y),
  }));
  const posiciones = disponerEnMatriz(unidades.length, feature.geometry.coordinates, {
    ocupadas,
  });
  const aInsertar = unidades.map((unidad, i) => ({
    especie: unidad.especie,
    fecha_plantacion: unidad.fecha_plantacion,
    observaciones: unidad.observaciones,
    pos_x: posiciones[i]?.x ?? 0.5,
    pos_y: posiciones[i]?.y ?? 0.5,
  }));

  if (aInsertar.length > 0) {
    const { error } = await supabase.rpc("reemplazar_arboles_del_plano", {
      p_huerto_id: uuid.data,
      p_anteriores: aReemplazar.map(({ id, updated_at }) => ({ id, updated_at })),
      p_nuevos: aInsertar,
    });
    if (error?.code === "GF001") {
      return {
        ok: false,
        error: `El plan gratuito admite ${FREE_LIMITS.arboles} árbol individual. Pásate a Huertero para sincronizar más árboles.`,
      };
    }
    if (error) {
      return { ok: false, error: "No se pudo completar la matriz. Tu inventario sigue intacto." };
    }
  }

  revalidatePath("/huerto");
  return {
    ok: true,
    total: posicionadas.length + unidades.length,
    nuevas: unidades.length,
  };
}

const MARCAR_ARBOL = z.object({
  huertoId: z.string().uuid(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  especie: especieDelCatalogo,
});

export type ArbolEnMapaResult =
  | {
      ok: true;
      arbol: {
        id: string;
        especie: string;
        huertoId: string;
        posX: number;
        posY: number;
      };
    }
  | { ok: false; error: string; limite?: true };

export async function agregarArbolEnMapa(
  input: z.input<typeof MARCAR_ARBOL>,
): Promise<ArbolEnMapaResult> {
  const parsed = MARCAR_ARBOL.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Datos para agregar inválidos." };
  const { huertoId, lat, lng, especie } = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "No autenticado." };

  const { data: huertoData } = await supabase
    .from("gf_huertos")
    .select("terreno_geojson, comuna")
    .eq("id", huertoId)
    .eq("user_id", user.id)
    .maybeSingle();
  const feature = parseTerrenoFeature(huertoData?.terreno_geojson);
  if (!feature) {
    return { ok: false, error: "Ese huerto no tiene un polígono válido en el mapa." };
  }

  const punto: PuntoMapa = { lat, lng };
  if (!puntoEnPoligono(punto, feature.geometry.coordinates[0] ?? [])) {
    return { ok: false, error: "Agrega dentro de un huerto delimitado." };
  }

  // La zona es la del lugar donde se planta, no la del perfil: la comuna que
  // el usuario fijó para el huerto, o si no fijó ninguna, la del punto tocado.
  const noApta = await rechazoPorZona(supabase, user.id, especie, {
    punto: { ...punto, comuna: (huertoData?.comuna as string | null) ?? null },
  });
  if (noApta) return { ok: false, error: noApta };

  const plan = await getPlanDe(supabase, user.id);
  const { count } = await supabase
    .from("gf_arboles")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);
  if (!puedeAgregarArbol(count ?? 0, plan)) {
    return {
      ok: false,
      error: `Llegaste al límite de ${FREE_LIMITS.arboles} árbol del plan gratuito. Pásate a Huertero para agregar todos los árboles que ves.`,
      limite: true,
    };
  }

  const pos = posDesdeLatLng(punto, feature.geometry.coordinates);
  const { data, error } = await supabase
    .from("gf_arboles")
    .insert({
      user_id: user.id,
      especie,
      cantidad: 1,
      huerto_id: huertoId,
      pos_x: pos.x,
      pos_y: pos.y,
    })
    .select("id")
    .single();

  if (error || !data) return { ok: false, error: "No se pudo agregar el árbol." };

  revalidatePath("/huerto");
  return {
    ok: true,
    arbol: { id: String(data.id), especie, huertoId, posX: pos.x, posY: pos.y },
  };
}
