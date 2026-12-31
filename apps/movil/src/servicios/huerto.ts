import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { randomUUID } from "expo-crypto";
import { hoyEnChile, sumarDias } from "@/logica/fechas";
import { anilloDe, areaM2, estaDentro, posDe, puntoDe, repartir, terrenoDe, type Anillo, type Pos, type Punto } from "@/logica/mapa";
import { ErrorApp, refrescarTodo } from "./semana";
import { useSesion } from "./sesion";
import { supabase } from "./supabase";

/** Un árbol, tal como está en `gf_arboles`. `cantidad` > 1: se anotaron juntos y aún no están en el mapa. */
export interface Arbol {
  id: string;
  especie: string;
  cantidad: number;
  /** AAAA-MM-DD, o null si no se sabe. */
  plantado: string | null;
  /** Tamaño, de 1 (recién plantado) a 4 (grande); `dim_edad`. */
  edadN: number | null;
  huertoId: string | null;
  pos: Pos | null;
  /** Lo que se escribe en la web y aquí solo se conserva. */
  otros: { observaciones: string | null; copa_m: number | null; metodo_riego: string | null; caudal_l_h: number | null };
}
export interface Huerto { id: string; nombre: string; superficie: number; anillo: Anillo | null }
export interface MiHuerto { huertos: Huerto[]; arboles: Arbol[] }

/** El mismo tope del plano de la web. */
export const MAXIMO_EN_MAPA = 200;

const NADA: Arbol["otros"] = { observaciones: null, copa_m: null, metodo_riego: null, caudal_l_h: null };
const claveDe = (userId: string | null) => ["huerto", userId ?? "ejemplo"] as const;

/** Un terreno inventado, sin foto: el de una persona real no se usa de ejemplo. */
function huertoDeEjemplo(): MiHuerto {
  const hoy = hoyEnChile();
  const arbol = (id: string, especie: string, dias: number, edadN: number, x: number, y: number): Arbol => ({ id, especie, cantidad: 1, plantado: sumarDias(hoy, -dias), edadN, huertoId: "ejemplo", pos: { x, y }, otros: NADA });
  return {
    huertos: [{ id: "ejemplo", nombre: "Mi huerto", superficie: 640, anillo: [[0, 0.00003], [0.00027, 0], [0.0003, 0.00021], [0.00005, 0.00025], [0, 0.00003]] }],
    arboles: [arbol("e1", "Duraznero", 2400, 4, 0.27, 0.72), arbol("e2", "Duraznero", 2380, 4, 0.56, 0.74), arbol("e3", "Limonero", 1500, 3, 0.8, 0.42), arbol("e4", "Ciruelo", 2300, 4, 0.36, 0.34)],
  };
}

type FilaArbol = { id: string; especie: string; cantidad: number; fecha_plantacion: string | null; edad_n: number | null; huerto_id: string | null; pos_x: number | null; pos_y: number | null } & Arbol["otros"];

async function leerHuerto(): Promise<MiHuerto> {
  const [h, a] = await Promise.all([
    supabase.from("gf_huertos").select("id, nombre, terreno_geojson, superficie_m2").order("created_at"),
    supabase.from("gf_arboles").select("id, especie, cantidad, fecha_plantacion, edad_n, huerto_id, pos_x, pos_y, observaciones, copa_m, metodo_riego, caudal_l_h").order("created_at").order("id"),
  ]);
  if (h.error || a.error) throw new ErrorApp("No pudimos traer tu huerto. Revisa tu conexión y vuelve a intentar.");
  return {
    huertos: h.data.map((f) => ({ id: f.id, nombre: f.nombre ?? "Mi huerto", superficie: Number(f.superficie_m2 ?? 0), anillo: anilloDe(f.terreno_geojson) })),
    arboles: (a.data as FilaArbol[]).map((f) => ({
      id: f.id, especie: f.especie, cantidad: f.cantidad, plantado: f.fecha_plantacion, edadN: f.edad_n, huertoId: f.huerto_id,
      pos: f.pos_x === null || f.pos_y === null ? null : { x: Number(f.pos_x), y: Number(f.pos_y) },
      otros: { observaciones: f.observaciones, copa_m: f.copa_m, metodo_riego: f.metodo_riego, caudal_l_h: f.caudal_l_h },
    })),
  };
}

export function useMiHuerto() {
  const { sesion } = useSesion();
  const deEjemplo = sesion.estado === "ejemplo";
  return useQuery({
    queryKey: claveDe(sesion.userId),
    queryFn: deEjemplo ? async () => huertoDeEjemplo() : leerHuerto,
    enabled: deEjemplo || sesion.estado === "cuenta",
    staleTime: deEjemplo ? Infinity : 60_000,
    networkMode: deEjemplo ? "always" : "online",
    retry: 1,
  });
}

/** Los que faltan por ubicar en este huerto: sin huerto, o en él pero sin lugar. */
export const sinLugar = (d: MiHuerto, huertoId: string) => d.arboles.filter((a) => a.huertoId === null || (a.huertoId === huertoId && !a.pos));
export const enElMapa = (d: MiHuerto, huertoId: string) => d.arboles.filter((a) => a.huertoId === huertoId && a.pos);
export const cuantos = (arboles: Arbol[]) => arboles.reduce((n, a) => n + a.cantidad, 0);

const MENSAJE: Record<string, string> = {
  GF001: "Tu plan no permite otro huerto.",
};
const revisar = (error: { code?: string } | null, si: string) => {
  if (error) throw new ErrorApp(MENSAJE[error.code ?? ""] ?? si);
};

const avisoNoSeDan = (especies: string[]) => `${especies.join(" y ")}: no se ${especies.length === 1 ? "da" : "dan"} en ese lugar, así que no ${especies.length === 1 ? "lo" : "los"} pusimos en el mapa.`;

const aFila = (a: Arbol, userId: string) => ({
  id: a.id, user_id: userId, especie: a.especie, cantidad: a.cantidad, fecha_plantacion: a.plantado, edad_n: a.edadN, huerto_id: a.huertoId, pos_x: a.pos?.x ?? null, pos_y: a.pos?.y ?? null, ...a.otros,
});

/**
 * Los árboles sin lugar, puestos en hileras. Los que se anotaron juntos se
 * separan: en el mapa cada árbol es uno. El primero conserva su id.
 */
export function ubicados(d: MiHuerto, huerto: Huerto): Arbol[] {
  if (!huerto.anillo) return [];
  const libres = MAXIMO_EN_MAPA - enElMapa(d, huerto.id).length;
  const unidades = sinLugar(d, huerto.id).flatMap((a) => Array.from({ length: a.cantidad }, (_, i): Arbol => ({ ...a, id: i === 0 ? a.id : randomUUID(), cantidad: 1, huertoId: huerto.id })));
  if (unidades.length > libres) throw new ErrorApp(`En el mapa caben ${MAXIMO_EN_MAPA} árboles y los tuyos son más.`, false);
  const lugares = repartir(unidades.length, huerto.anillo, enElMapa(d, huerto.id).map((a) => a.pos!));
  return unidades.map((a, i) => ({ ...a, pos: lugares[i] }));
}

type Cambio = Partial<Pick<Arbol, "plantado" | "edadN" | "pos">>;

export function useCambiarHuerto(alFallar: (mensaje: string) => void) {
  const cliente = useQueryClient();
  const { sesion } = useSesion();
  const userId = sesion.userId;
  const clave = claveDe(userId);
  const refrescar = () => (userId ? refrescarTodo(cliente) : undefined);
  const falla = (e: Error) => alFallar(e instanceof ErrorApp ? e.message : "No se pudo guardar. Vuelve a intentar.");

  /** Muestra el cambio al tiro y lo devuelve si no se pudo guardar. */
  const alTiro = async (cambio: (d: MiHuerto) => MiHuerto) => {
    await cliente.cancelQueries({ queryKey: clave });
    const antes = cliente.getQueryData<MiHuerto>(clave);
    if (antes) cliente.setQueryData(clave, cambio(antes));
    return { antes };
  };
  const devolver = (e: Error, _v: unknown, c: { antes: MiHuerto | undefined } | undefined) => {
    if (c?.antes) cliente.setQueryData(clave, c.antes);
    falla(e);
  };

  const editar = useMutation({
    networkMode: "always",
    scope: { id: "huerto" },
    mutationFn: async ({ id, cambio }: { id: string; cambio: Cambio }) => {
      if (!userId) return;
      const fila = {
        ...("plantado" in cambio ? { fecha_plantacion: cambio.plantado } : {}),
        ...("edadN" in cambio ? { edad_n: cambio.edadN } : {}),
        ...(cambio.pos ? { pos_x: cambio.pos.x, pos_y: cambio.pos.y } : {}),
      };
      revisar((await supabase.from("gf_arboles").update(fila).eq("id", id)).error, "No se pudo guardar. Revisa tu conexión y vuelve a intentar.");
    },
    onMutate: ({ id, cambio }) => alTiro((d) => ({ ...d, arboles: d.arboles.map((a) => (a.id === id ? { ...a, ...cambio } : a)) })),
    onError: devolver,
    onSettled: refrescar,
  });

  const quitar = useMutation({
    networkMode: "always",
    mutationFn: async (id: string) => {
      if (userId) revisar((await supabase.from("gf_arboles").delete().eq("id", id)).error, "No se pudo quitar. Revisa tu conexión y vuelve a intentar.");
    },
    onMutate: (id) => alTiro((d) => ({ ...d, arboles: d.arboles.filter((a) => a.id !== id) })),
    onError: devolver,
    onSettled: refrescar,
  });

  /**
   * Guarda dónde quedó cada árbol, una especie a la vez: si una no se da en ese
   * lugar, las demás igual quedan ubicadas. Devuelve los que no se pudieron.
   */
  const guardarLugares = async (arboles: Arbol[]): Promise<string[]> => {
    const noSeDan: string[] = [];
    if (!userId) return noSeDan;
    for (const especie of new Set(arboles.map((a) => a.especie))) {
      const { error } = await supabase.from("gf_arboles").upsert(arboles.filter((a) => a.especie === especie).map((a) => aFila(a, userId)));
      if (error?.code === "GF007") noSeDan.push(especie);
      else revisar(error, "No se pudieron ubicar tus árboles. Vuelve a intentar.");
    }
    return noSeDan;
  };

  const ubicar = useMutation({
    networkMode: "always",
    mutationFn: async (huerto: Huerto) => {
      const d = cliente.getQueryData<MiHuerto>(clave);
      if (!d) return;
      const todos = ubicados(d, huerto);
      const noSeDan = await guardarLugares(todos);
      const nuevos = todos.filter((a) => !noSeDan.includes(a.especie));
      const ids = new Set(nuevos.map((a) => a.id));
      cliente.setQueryData<MiHuerto>(clave, { ...d, arboles: [...d.arboles.filter((a) => !ids.has(a.id)), ...nuevos] });
      if (noSeDan.length) throw new ErrorApp(avisoNoSeDan(noSeDan), false);
    },
    onError: falla,
    onSettled: refrescar,
  });

  /** Crea el huerto con ese borde o, si ya existe, se lo cambia. `aviso`: lo que quedó sin ubicar. */
  const marcar = useMutation({
    networkMode: "always",
    mutationFn: async ({ esquinas, id, nuevo }: { esquinas: Punto[]; id: string; nuevo: boolean }): Promise<{ aviso: string | null }> => {
      if (!userId) throw new ErrorApp("Entra con tu cuenta para hacer tu mapa.", false);
      const terreno = terrenoDe(esquinas);
      const anillo = terreno.geometry.coordinates[0] as Anillo;
      const superficie = Math.round(areaM2(anillo));
      const d = cliente.getQueryData<MiHuerto>(clave) ?? { huertos: [], arboles: [] };
      const previo = d.huertos.find((h) => h.id === id);
      const nombre = previo?.nombre ?? (d.huertos.length === 0 ? "Mi huerto" : `Huerto ${d.huertos.length + 1}`);
      // Con el id puesto aquí, reintentar no crea dos huertos.
      const { error } = nuevo
        ? await supabase.from("gf_huertos").upsert({ id, user_id: userId, nombre, terreno_geojson: terreno, superficie_m2: superficie })
        : await supabase.from("gf_huertos").update({ terreno_geojson: terreno, superficie_m2: superficie }).eq("id", id);
      revisar(error, "No se pudo guardar tu mapa. Revisa tu conexión y vuelve a intentar.");

      const huerto: Huerto = { id, nombre, superficie, anillo };
      const huertos = previo ? d.huertos.map((h) => (h.id === id ? huerto : h)) : [...d.huertos, huerto];
      // La suma que usa el perfil de la web; si falla no cambia nada de lo que ve la persona.
      await supabase.from("perfiles").update({ superficie_m2: huertos.reduce((n, h) => n + h.superficie, 0) }).eq("id", userId);

      // Un árbol sigue en el mismo punto del suelo; si quedó fuera del borde nuevo, se reubica.
      const corridos = previo?.anillo
        ? enElMapa(d, id).map((a) => {
            const p = puntoDe(a.pos!, previo.anillo!);
            return { ...a, pos: estaDentro(p, anillo) ? posDe(p, anillo) : null };
          })
        : [];
      const porId = new Map(corridos.map((a) => [a.id, a]));
      const despues: MiHuerto = { huertos, arboles: d.arboles.map((a) => porId.get(a.id) ?? a) };
      cliente.setQueryData(clave, despues);
      // El mapa ya quedó guardado: si un árbol no se pudo ubicar, se avisa y se sigue.
      try {
        const noSeDan = await guardarLugares([...corridos.filter((a) => a.pos), ...ubicados(despues, huerto)]);
        return { aviso: noSeDan.length ? avisoNoSeDan(noSeDan) : null };
      } catch (e) {
        return { aviso: e instanceof ErrorApp ? e.message : "Faltó ubicar tus árboles." };
      }
    },
    onSettled: refrescar,
  });

  return { editar, quitar, ubicar, marcar };
}

/** Dónde empieza el mapa de quien aún no marca su huerto: el centro de su comuna. */
export function useCentroDeComuna(comuna: string | null | undefined) {
  return useQuery({
    queryKey: ["centro", comuna],
    enabled: Boolean(comuna),
    staleTime: Infinity,
    queryFn: async (): Promise<Punto> => {
      const { data, error } = await supabase.from("dim_comunas").select("lat, lng").eq("comuna", comuna!).single();
      if (error) throw new ErrorApp("No pudimos encontrar tu comuna en el mapa.");
      return { lat: Number(data.lat), lng: Number(data.lng) };
    },
  });
}
