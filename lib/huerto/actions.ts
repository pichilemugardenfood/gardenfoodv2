"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { especieDelCatalogo } from "@/lib/agronomy/especieValida";
import { createClient } from "@/lib/supabase/server";
import type { ArbolUpdate } from "@/lib/supabase/tipos";
import { ESPECIES } from "@/lib/agronomy";
import {
  FREE_LIMITS,
  puedeAgregarArbol,
  puedeAgregarCultivo,
  type PlanAcceso,
} from "@/lib/payments/plans";
import { rechazoPorZona } from "@/lib/huerto/aptitud-servidor";

export async function getPlanDe(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<PlanAcceso> {
  const { data } = await supabase
    .from("perfiles")
    .select("plan")
    .eq("id", userId)
    .maybeSingle();
  return (data?.plan as PlanAcceso | undefined) ?? "gratuito";
}

export async function listarEspecies(): Promise<
  { dbKey: string; nombre: string }[]
> {
  return ESPECIES.map((e) => ({ dbKey: e.dbKey, nombre: e.nombre }));
}

const AGREGAR_CULTIVO = z.object({
  especie: especieDelCatalogo,
  cantidad: z.number().int().min(1).max(1000).default(1),
});

const LIMITE_CULTIVOS = {
  error: `Llegaste al límite de ${FREE_LIMITS.cultivos} cultivos del plan gratuito. Pásate a Huertero para cultivar sin límites.`,
  limite: true as const,
};

export async function agregarCultivo(input: z.input<typeof AGREGAR_CULTIVO>) {
  const parsed = AGREGAR_CULTIVO.parse(input);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const noApta = await rechazoPorZona(supabase, user.id, parsed.especie);
  if (noApta) return { error: noApta };

  const plan = await getPlanDe(supabase, user.id);
  if (plan === "gratuito") {
    const { count } = await supabase
      .from("gf_cultivos")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id);
    if (!puedeAgregarCultivo(count ?? 0, plan)) {
      return LIMITE_CULTIVOS;
    }
  }

  const { error } = await supabase
    .from("gf_cultivos")
    .insert({ user_id: user.id, especie: parsed.especie, cantidad: parsed.cantidad });

  if (error) {
    // SQLSTATE from enforce_crop_plan_limit, e.g. when concurrent writes fill the quota.
    if (error.code === "GF001") return LIMITE_CULTIVOS;
    if (error.code === "23505") {
      return { error: "Ya tienes esa especie en tu huerto." };
    }
    return { error: "No se pudo agregar el cultivo." };
  }

  revalidatePath("/huerto");
  return { ok: true as const };
}

export async function eliminarCultivo(especie: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { error } = await supabase
    .from("gf_cultivos")
    .delete()
    .eq("user_id", user.id)
    .eq("especie", especie);

  if (error) return { error: "No se pudo eliminar el cultivo." };

  revalidatePath("/huerto");
  return { ok: true as const };
}

const ACTUALIZAR_CULTIVO = z.object({
  cantidad: z.number().int().min(1).max(1000),
});

export async function actualizarCultivo(
  especie: string,
  input: { cantidad: number },
) {
  const parsed = ACTUALIZAR_CULTIVO.parse(input);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { error } = await supabase
    .from("gf_cultivos")
    .update({ cantidad: parsed.cantidad })
    .eq("user_id", user.id)
    .eq("especie", especie);

  if (error) return { error: "No se pudo actualizar el cultivo." };

  revalidatePath("/huerto");
  return { ok: true as const };
}

const CICLO_ESTADO: Record<string, "pendiente" | "en_proceso" | "completada"> = {
  pendiente: "en_proceso",
  en_proceso: "completada",
  completada: "pendiente",
};

export async function avanzarEstadoTarea(id: string, estadoActual: string) {
  const siguiente = CICLO_ESTADO[estadoActual];
  if (!siguiente) return { error: "Estado inválido." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { error } = await supabase
    .from("gf_tareas")
    .update({ estado: siguiente })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "No se pudo actualizar la tarea." };

  revalidatePath("/huerto");
  revalidatePath("/calendario");
  return { ok: true as const };
}

export async function eliminarTarea(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { error } = await supabase
    .from("gf_tareas")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "No se pudo eliminar la tarea." };

  revalidatePath("/huerto");
  revalidatePath("/calendario");
  return { ok: true as const };
}

const AGREGAR_TAREA = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  especie: especieDelCatalogo.nullable().optional(),
  tipo: z.enum(["riego", "nutricion", "sanidad", "personalizada"]),
  texto: z.string().min(1).max(300),
  origenId: z.string().nullable().optional(),
});

export async function agregarTarea(input: z.infer<typeof AGREGAR_TAREA>) {
  const parsed = AGREGAR_TAREA.parse(input);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { error } = await supabase.from("gf_tareas").insert({
    user_id: user.id,
    fecha: parsed.fecha,
    especie: parsed.especie ?? null,
    tipo: parsed.tipo,
    texto: parsed.texto,
    origen_id: parsed.origenId ?? null,
    estado: "pendiente",
  });

  if (error) return { error: "No se pudo crear la tarea." };

  revalidatePath("/huerto");
  revalidatePath("/calendario");
  return { ok: true as const };
}

const AGREGAR_ARBOL = z.object({
  especie: especieDelCatalogo,
  cantidad: z.number().int().min(1).max(1000).default(1),
  fechaPlantacion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  observaciones: z.string().max(500).nullable().optional(),
});

export async function agregarArbol(input: z.input<typeof AGREGAR_ARBOL>) {
  const parsed = AGREGAR_ARBOL.parse(input);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const noApta = await rechazoPorZona(supabase, user.id, parsed.especie);
  if (noApta) return { error: noApta };

  const plan = await getPlanDe(supabase, user.id);
  if (plan === "gratuito") {
    const { count } = await supabase
      .from("gf_arboles")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id);
    if (!puedeAgregarArbol(count ?? 0, plan)) {
      return {
        error: `Llegaste al límite de ${FREE_LIMITS.arboles} árbol del plan gratuito. Pásate a Huertero para registrar sin límites.`,
        limite: true as const,
      };
    }
  }

  const { error } = await supabase.from("gf_arboles").insert({
    user_id: user.id,
    especie: parsed.especie,
    cantidad: parsed.cantidad,
    fecha_plantacion: parsed.fechaPlantacion ?? null,
    observaciones: parsed.observaciones ?? null,
  });

  if (error) return { error: "No se pudo agregar el árbol." };

  revalidatePath("/huerto");
  return { ok: true as const };
}

const ACTUALIZAR_ARBOL = z.object({
  especie: especieDelCatalogo.optional(),
  cantidad: z.number().int().min(1).max(1000).optional(),
  fechaPlantacion: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  observaciones: z.string().max(500).nullable().optional(),
  huertoId: z.string().uuid().nullable().optional(),
  posX: z.number().min(0).max(1).optional(),
  posY: z.number().min(0).max(1).optional(),
  /**
   * Edad como `dim_edad.edad_n` (1..4), no como rótulo.
   *
   * Antes era `edadClase: z.enum(["recien","joven","inicial","adulto"])`, un
   * cuarto vocabulario que solo existia en `EditarArbolDialog`, que tenia los
   * dos mapas de traduccion a mano. Guardar el numero evita tenerlos: el
   * nombre largo sale de `dim_edad` cuando haga falta mostrarlo.
   */
  edadN: z.number().int().min(1).max(4).nullable().optional(),
  copaM: z.number().min(0.2).max(12).nullable().optional(),
  metodoRiego: z.enum(["balde", "manguera", "goteo"]).nullable().optional(),
  caudalLH: z.number().min(0).max(500).nullable().optional(),
});

export async function actualizarArbol(
  id: string,
  input: z.input<typeof ACTUALIZAR_ARBOL>,
) {
  const parsed = ACTUALIZAR_ARBOL.parse(input);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  if (parsed.especie !== undefined || parsed.huertoId !== undefined) {
    // Solo si CAMBIA la especie o el huerto: un árbol que ya existe con una
    // especie no apta (dato viejo) se puede seguir editando sin bloquearlo, pero
    // no se puede cambiar a una especie no apta ni llevarlo a un huerto en una
    // zona donde no se da. La zona es la del huerto destino.
    const { data: actual } = await supabase
      .from("gf_arboles")
      .select("especie, huerto_id")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (actual) {
      const especieFinal = parsed.especie ?? (actual.especie as string);
      const huertoFinal =
        parsed.huertoId !== undefined ? parsed.huertoId : ((actual.huerto_id as string | null) ?? null);
      const cambia = especieFinal !== actual.especie || huertoFinal !== (actual.huerto_id ?? null);
      if (cambia) {
        const noApta = await rechazoPorZona(supabase, user.id, especieFinal, { huertoId: huertoFinal });
        if (noApta) return { error: noApta };
      }
    }
  }

  if (parsed.huertoId !== undefined && parsed.huertoId !== null) {
    const { data: huerto } = await supabase
      .from("gf_huertos")
      .select("id")
      .eq("id", parsed.huertoId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!huerto) return { error: "Ese huerto no existe en tu mapa." };
  }

  if (parsed.cantidad !== undefined) {
    const { data: fila } = await supabase
      .from("gf_arboles")
      .select("huerto_id")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (fila?.huerto_id) {
      return {
        error:
          "Este árbol está en un plano del mapa: cambia la cantidad desde el plano (agrega o elimina unidades).",
      };
    }
  }

  // Reubicación manual en el plano: exige que el árbol ya esté posicionado
  // en un huerto propio; clamp defensivo a 0..1 aunque el cliente ya recorta.
  if (parsed.posX !== undefined || parsed.posY !== undefined) {
    const { data: fila } = await supabase
      .from("gf_arboles")
      .select("huerto_id")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!fila?.huerto_id) {
      return { error: "Ese árbol aún no está en un plano." };
    }
    const { data: huerto } = await supabase
      .from("gf_huertos")
      .select("id")
      .eq("id", fila.huerto_id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!huerto) return { error: "Ese huerto no existe en tu mapa." };
  }

  const patch: ArbolUpdate = {};
  if (parsed.especie !== undefined) patch.especie = parsed.especie;
  if (parsed.cantidad !== undefined) patch.cantidad = parsed.cantidad;
  if (parsed.fechaPlantacion !== undefined) patch.fecha_plantacion = parsed.fechaPlantacion;
  if (parsed.observaciones !== undefined) patch.observaciones = parsed.observaciones;
  if (parsed.posX !== undefined)
    patch.pos_x = Math.max(0, Math.min(1, parsed.posX));
  if (parsed.posY !== undefined)
    patch.pos_y = Math.max(0, Math.min(1, parsed.posY));
  if (parsed.edadN !== undefined) patch.edad_n = parsed.edadN;
  if (parsed.copaM !== undefined) patch.copa_m = parsed.copaM;
  if (parsed.metodoRiego !== undefined) patch.metodo_riego = parsed.metodoRiego;
  if (parsed.caudalLH !== undefined) patch.caudal_l_h = parsed.caudalLH;
  if (parsed.huertoId !== undefined) {
    patch.huerto_id = parsed.huertoId;
    if (parsed.huertoId === null) {
      patch.pos_x = null;
      patch.pos_y = null;
    }
  }
  if (Object.keys(patch).length === 0) return { ok: true as const };

  const { error } = await supabase
    .from("gf_arboles")
    .update(patch)
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "No se pudo actualizar el árbol." };

  revalidatePath("/huerto");
  return { ok: true as const };
}

const MOVER_ARBOL = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
});

/** Reubicación manual por drag & drop en el plano 2D: persiste posX/posY. */
export async function moverArbol(id: string, input: z.input<typeof MOVER_ARBOL>) {
  const parsed = MOVER_ARBOL.parse(input);
  return actualizarArbol(id, { posX: parsed.x, posY: parsed.y });
}

export async function eliminarArbol(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { error } = await supabase
    .from("gf_arboles")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "No se pudo eliminar el árbol." };

  revalidatePath("/huerto");
  return { ok: true as const };
}
/* ---------- Asistente del huerto (modal «Abrir asistente») ---------- */

/** Marca que el asistente ya corrió (el modal no vuelve a marcarlo). */
export async function marcarAsistenteCompletado() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { data: actualizadas, error } = await supabase
    .from("perfiles")
    .update({ asistente_completado_at: new Date().toISOString() })
    .eq("id", user.id)
    .select("id");

  if (error) return { error: "No se pudo guardar el estado del asistente." };
  if (!actualizadas?.length) return { error: "Primero elige tu comuna en Perfil." };

  revalidatePath("/huerto");
  return { ok: true as const };
}

/** «No volver a mostrar» de la bienvenida (true la oculta, false la reactiva). */
export async function fijarBienvenidaOculta(oculta: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { error } = await supabase
    .from("perfiles")
    .update({ bienvenida_oculta_at: oculta ? new Date().toISOString() : null })
    .eq("id", user.id);

  if (error) return { error: "No se pudo guardar la preferencia." };
  return { ok: true as const };
}

/* ---------- Cuidados por especie: «Lo eché» (Propuesta E / módulo Especies) ---------- */

const REGISTRAR_APLICACION = z.object({
  especie: especieDelCatalogo,
  arbolId: z.string().uuid().nullable().optional(),
  huertoId: z.string().uuid().nullable().optional(),
  momento: z.string().min(1).max(80),
  producto: z.string().min(1).max(120),
  gramos: z.number().min(0).max(100000).nullable().optional(),
  /** Primer mes (¿Día 1?) del período siguiente para re-agendar. Ej: "Sep, Oct" */
  mesesProximoMomento: z.string().max(80).nullable().optional(),
});

const MESES_AB = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

function proximaFechaDeMeses(meses: string, hoy = new Date()): string | null {
  const tokens = meses.split(/[, ]+/).filter(Boolean).map((t) => t.slice(0, 3));
  for (const token of tokens) {
    const idx = MESES_AB.findIndex((m) => m.toLowerCase() === token.toLowerCase());
    if (idx < 0) continue;
    const anio = idx >= hoy.getMonth() ? hoy.getFullYear() : hoy.getFullYear() + 1;
    return `${anio}-${String(idx + 1).padStart(2, "0")}-01`;
  }
  return null;
}

/**
 * Registra «Lo eché» (gf_aplicaciones) y agenda el cuidado siguiente
 * en el Calendario del usuario (gf_tareas, tipo nutricion).
 */
export async function registrarAplicacion(input: z.input<typeof REGISTRAR_APLICACION>) {
  const parsed = REGISTRAR_APLICACION.parse(input);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const arbolId = parsed.arbolId ?? null;
  let huertoId = parsed.huertoId ?? null;

  // Aplicación grupal: si no viene árbol, se registra sin arbol_id (por especie) el resto igual.
  if (arbolId) {
    const { data: fila } = await supabase
      .from("gf_arboles")
      .select("huerto_id")
      .eq("id", arbolId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (!fila) return { error: "Árbol no encontrado." };
    huertoId = fila.huerto_id;
  }

  const { error: errorAp } = await supabase.from("gf_aplicaciones").insert({
    user_id: user.id,
    arbol_id: arbolId,
    especie: parsed.especie,
    territorio_huerto_id: huertoId,
    momento: parsed.momento,
    producto: parsed.producto,
    gramos: parsed.gramos ?? null,
  });
  if (errorAp) return { error: "No se pudo registrar la aplicación." };

  if (parsed.mesesProximoMomento) {
    const fecha = proximaFechaDeMeses(parsed.mesesProximoMomento);
    if (fecha) {
      await supabase.from("gf_tareas").insert({
        user_id: user.id,
        fecha,
        especie: parsed.especie,
        tipo: "nutricion",
        texto: `${parsed.momento} · ${parsed.producto} (${parsed.especie})`,
      });
    }
  }

  revalidatePath("/huerto");
  revalidatePath("/calendario");
  revalidatePath("/especie/especies");
  return { ok: true as const };
}
