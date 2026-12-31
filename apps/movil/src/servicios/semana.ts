import type { GrupoArboles, Labor, PlantarMovil, SemanaMovil } from "@contrato";
import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import ejemplo from "@/datos/ejemplo.json";
import { hoyEnChile, sumarDias } from "@/logica/fechas";
import { aplicarCambio, type Cambio } from "@/logica/labores";
import type { Pos } from "@mapa";
import { pedir } from "./red";
import { API_URL, supabase } from "./supabase";
import { useSesion } from "./sesion";

/** Error con un mensaje que la persona puede leer. */
export class ErrorApp extends Error {
  constructor(mensaje: string, readonly reintentable = true) {
    super(mensaje);
  }
}

/** Pide algo a la web con la sesión de la persona. Con `cuerpo`, es un POST. */
export async function pedirApi<T>(ruta: string, { cuerpo, espera, siFalla = "Algo falló de nuestro lado. Vuelve a intentar en un rato." }: { cuerpo?: object; espera?: number; siFalla?: string } = {}): Promise<T> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new ErrorApp("Tu sesión terminó. Vuelve a entrar.", false);
  let r: Response;
  try {
    const headers = { Authorization: `Bearer ${data.session.access_token}`, Accept: "application/json" };
    r = await pedir(`${API_URL}/api/v1/${ruta}`, cuerpo ? { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) } : { headers }, espera);
  } catch {
    throw new ErrorApp(__DEV__ ? `No llegamos a ${API_URL}. ¿Está corriendo "pnpm dev" en la carpeta gardenfoodv2?` : "No hay conexión. Cuando vuelva la señal, desliza hacia abajo.");
  }
  if (r.status === 401) throw new ErrorApp("Tu sesión terminó. Vuelve a entrar.", false);
  if (__DEV__ && r.status === 404) throw new ErrorApp(`${API_URL} todavía no tiene /api/v1/${ruta}.`, false);
  if (!r.ok) throw new ErrorApp(siFalla);
  return (await r.json()) as T;
}

const pedirSemana = () => pedirApi<SemanaMovil>("semana");

function semanaDeEjemplo(): SemanaMovil {
  const hoy = hoyEnChile();
  const mes = (ejemplo.meses as unknown as Record<string, { labores: Labor[]; arboles: GrupoArboles[] }>)[String(Number(hoy.slice(5, 7)))];
  const clima = ejemplo.clima as unknown as SemanaMovil["clima"];
  return {
    hoy, lunes: hoy, domingo: sumarDias(hoy, 6), nombre: null, comuna: ejemplo.comuna, plan: "gratuito", agendaHasta: sumarDias(hoy, 13),
    labores: mes.labores,
    arboles: mes.arboles,
    clima: clima && { ...clima, dias: clima.dias.map((d, i) => ({ ...d, fecha: sumarDias(hoy, i) })) },
  };
}

const claveDe = (userId: string | null) => ["semana", userId ?? "ejemplo"] as const;

export function useSemana() {
  const { sesion } = useSesion();
  const deEjemplo = sesion.estado === "ejemplo";
  return useQuery({
    queryKey: claveDe(sesion.userId),
    queryFn: deEjemplo ? async () => semanaDeEjemplo() : pedirSemana,
    enabled: deEjemplo || sesion.estado === "cuenta",
    staleTime: deEjemplo ? Infinity : 60_000,
    networkMode: deEjemplo ? "always" : "online",
    // Un reintento y se avisa: esperar tres veces es dejar a la persona mirando.
    retry: (n, e) => n < 1 && !(e instanceof ErrorApp && !e.reintentable),
  });
}

/* Guardar cambios ------------------------------------------------------------ */

type Envio = { userId: string | null; cambio: Cambio };
const CLAVE_CAMBIO = ["labor"] as const;

const MENSAJE: Record<string, string> = {
  GF006: "Tu plan no llega hasta ese día. Elige uno más cercano.",
};

async function guardar({ userId, cambio: c }: Envio): Promise<void> {
  if (!userId) return; // Huerto de ejemplo: solo cambia en pantalla.
  const { data } = await supabase.auth.getSession();
  // Un cambio guardado sin señal es de quien lo hizo, no de quien entró después.
  if (data.session?.user.id !== userId) throw new ErrorApp("Tu sesión terminó. Vuelve a entrar.", false);

  const tareas = supabase.from("gf_tareas");
  const { error } = await (c.accion === "tomar"
    ? tareas.upsert({
        id: c.tareaId, user_id: userId, fecha: c.fecha, especie: c.labor.especie, tipo: c.labor.tipo,
        texto: c.labor.detalle, origen_id: c.labor.origenId, estado: c.hecha ? "completada" : "pendiente",
      })
    : c.accion === "estado"
      ? tareas.update({ estado: c.hecha ? "completada" : "pendiente" }).eq("id", c.tareaId)
      : c.accion === "mover"
        ? tareas.update({ fecha: c.fecha, estado: "pendiente" }).eq("id", c.tareaId)
        : tareas.delete().eq("id", c.tareaId));
  if (error) throw new ErrorApp(MENSAJE[error.code] ?? "No se pudo guardar. Vuelve a intentar.", !error.code);
}

/**
 * Va en el cliente y no en el hook: los cambios hechos sin señal se guardan en
 * el teléfono y, al reabrir la app, no hay ningún componente que los mande.
 */
export function configurarCambios(cliente: QueryClient) {
  cliente.setMutationDefaults(CLAVE_CAMBIO, {
    mutationFn: guardar,
    // De a uno y en orden: terminar y deshacer sin señal deben llegar así.
    scope: { id: "labores" },
    retry: (n, e) => n < 3 && !(e instanceof ErrorApp && !e.reintentable),
  });
}

export function useCambiarLabor(alFallar: (mensaje: string) => void) {
  const cliente = useQueryClient();
  const { sesion } = useSesion();
  const clave = claveDe(sesion.userId);
  const m = useMutation<void, Error, Envio, { antes: SemanaMovil | undefined }>({
    mutationKey: CLAVE_CAMBIO,
    networkMode: sesion.userId ? "online" : "always",
    onMutate: async ({ cambio }) => {
      await cliente.cancelQueries({ queryKey: clave });
      const antes = cliente.getQueryData<SemanaMovil>(clave);
      if (antes) cliente.setQueryData(clave, aplicarCambio(antes, cambio));
      return { antes };
    },
    onError: (e, _envio, contexto) => {
      if (contexto?.antes) cliente.setQueryData(clave, contexto.antes);
      alFallar(e instanceof ErrorApp ? e.message : "No se pudo guardar. Vuelve a intentar.");
    },
    onSettled: () => {
      if (sesion.userId && cliente.isMutating({ mutationKey: CLAVE_CAMBIO }) === 1) return Promise.all([clave, ["pendientes"]].map((queryKey) => cliente.invalidateQueries({ queryKey })));
    },
  });
  return (cambio: Cambio) => m.mutate({ userId: sesion.userId, cambio });
}

/** Lo que cambia al plantar, mover o quitar un árbol: la semana, el mapa, el vivero y el cupo del plan. */
export const refrescarTodo = (cliente: QueryClient) => Promise.all(["semana", "huerto", "plantar", "plan", "pendientes"].map((k) => cliente.invalidateQueries({ queryKey: [k] })));

/* Plantar -------------------------------------------------------------------- */

export function useOpcionesParaPlantar(huerto: string | null) {
  const { sesion } = useSesion();
  return useQuery({
    queryKey: ["plantar", sesion.userId, huerto],
    queryFn: () => pedirApi<PlantarMovil>(huerto ? `plantar?huerto=${huerto}` : "plantar"),
    enabled: sesion.estado === "cuenta",
    // El cupo cambia al plantar: cada vez que se abre, se pregunta.
    staleTime: 0,
    // Al cambiar de huerto se siguen viendo las frutas mientras llega lo nuevo.
    placeholderData: (antes) => antes,
    retry: (n, e) => n < 1 && !(e instanceof ErrorApp && !e.reintentable),
  });
}

const NO_SE_PLANTO: Record<string, string> = {
  GF002: "Ya elegiste todos los tipos de árbol de tu plan.",
  GF005: "Ese árbol no está en tu plan.",
  GF007: "Ese árbol no se da en ese lugar.",
};

export type Plantacion = {
  /** Un id por árbol, puestos aquí: un reintento no planta dos veces. */
  ids: string[];
  especie: string;
  huertoId: string | null;
  edadN: number | null;
  plantado: string | null;
  /** Un lugar por árbol si su huerto tiene mapa; si no, se anotan juntos en una fila. */
  lugares: Pos[] | null;
};

export function usePlantar() {
  const cliente = useQueryClient();
  const { sesion } = useSesion();
  const refrescar = () => refrescarTodo(cliente);
  const plantar = useMutation({
    mutationFn: async (p: Plantacion) => {
      if (!sesion.userId) throw new ErrorApp("Entra con tu cuenta para plantar.", false);
      const comun = { user_id: sesion.userId, especie: p.especie, huerto_id: p.huertoId, edad_n: p.edadN, fecha_plantacion: p.plantado };
      const { error } = await supabase.from("gf_arboles").upsert(
        (p.lugares ? p.ids : p.ids.slice(0, 1)).map((id, i) => ({ id, ...comun, cantidad: p.lugares ? 1 : p.ids.length, pos_x: p.lugares?.[i].x ?? null, pos_y: p.lugares?.[i].y ?? null })),
      );
      if (error) throw new ErrorApp(NO_SE_PLANTO[error.code] ?? "No se pudo plantar. Revisa tu conexión y vuelve a intentar.");
    },
    // Sin señal se avisa al tiro: el cupo y la zona los decide la base.
    networkMode: "always",
    onSuccess: refrescar,
  });
  const arrancar = useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await supabase.from("gf_arboles").delete().in("id", ids);
      if (error) throw new ErrorApp("No se pudo deshacer.");
    },
    onSuccess: refrescar,
  });
  return { plantar, arrancar };
}

/* Comuna --------------------------------------------------------------------- */

export function useComunas() {
  return useQuery({
    queryKey: ["comunas"],
    staleTime: 7 * 86_400_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("dim_comunas").select("comuna, region").order("comuna");
      if (error) throw new ErrorApp("No pudimos traer las comunas.");
      return data as { comuna: string; region: string }[];
    },
  });
}

export function useGuardarComuna() {
  const cliente = useQueryClient();
  const { sesion } = useSesion();
  return useMutation({
    mutationFn: async (comuna: string) => {
      if (!sesion.userId) throw new ErrorApp("Entra con tu cuenta para guardar tu comuna.", false);
      const { data, error } = await supabase.from("perfiles").update({ comuna }).eq("id", sesion.userId).select("id");
      if (error) throw new ErrorApp("No se pudo guardar tu comuna. Vuelve a intentar.");
      if (data.length > 0) return;
      // Hay cuentas antiguas sin fila en `perfiles` (ver lib/auth/actions.ts en la web).
      const { data: s } = await supabase.auth.getUser();
      const nombre: unknown = s.user?.user_metadata?.nombre;
      const alta = await supabase.from("perfiles").insert({ id: sesion.userId, email: s.user?.email, nombre: typeof nombre === "string" ? nombre : "", comuna });
      if (alta.error) throw new ErrorApp("No se pudo guardar tu comuna. Vuelve a intentar.");
    },
    onSuccess: () => cliente.invalidateQueries({ queryKey: claveDe(sesion.userId) }),
  });
}
