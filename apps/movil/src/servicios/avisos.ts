import type { SemanaMovil } from "@contrato";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { avisosPorMandar, DE_FABRICA, pendientesDe, type Aviso, type Preferencias } from "@/logica/avisos";
import { hoyEnChile, sumarDias } from "@/logica/fechas";
import { pedirPermiso, programar, verPermiso, type Permiso } from "./avisador";
import { ErrorApp, useSemana } from "./semana";
import { useSesion } from "./sesion";
import { supabase } from "./supabase";

/** Un valor que varias pantallas miran a la vez. */
function compartido<T>(inicial: T) {
  let valor = inicial;
  const oyentes = new Set<() => void>();
  const suscribir = (o: () => void) => { oyentes.add(o); return () => void oyentes.delete(o); };
  const leer = () => valor;
  return {
    leer,
    poner: (v: T) => { valor = v; for (const o of oyentes) o(); },
    // Es un hook, pero vive en un objeto: se llama siempre desde los de abajo.
    usar: () => useSyncExternalStore(suscribir, leer, () => inicial),
  };
}

/* Preferencias: son de este teléfono, no de la cuenta. ------------------------ */

const CLAVE = "agrofrutal-avisos";
const CLAVE_MANDADOS = "agrofrutal-avisos-mandados";
type Guardado = Preferencias & { /** Hasta qué día no volver a preguntar. */ masTarde: string | null };
const RECIEN: Guardado = { ...DE_FABRICA, masTarde: null };

const preferencias = compartido<Guardado | null>(null);
const permiso = compartido<Permiso | null>(null);
const proximos = compartido<Aviso[]>([]);

const cargadas = (async (): Promise<Guardado> => {
  const texto = await AsyncStorage.getItem(CLAVE).catch(() => null);
  if (!preferencias.leer()) preferencias.poner({ ...RECIEN, ...(texto ? (JSON.parse(texto) as Partial<Guardado>) : {}) });
  return preferencias.leer()!;
})();

export function cambiarPreferencias(cambio: Partial<Guardado>) {
  const nuevas = { ...(preferencias.leer() ?? RECIEN), ...cambio };
  preferencias.poner(nuevas);
  void AsyncStorage.setItem(CLAVE, JSON.stringify(nuevas)).catch(() => {});
}

/** null mientras se leen. */
export const usePreferencias = preferencias.usar;
/** null mientras se averigua. */
export const usePermisoAvisos = permiso.usar;
/** Los que ya quedaron programados, el más cercano primero. */
export const useProximosAvisos = proximos.usar;

/** La persona dijo que sí: pide el permiso del teléfono y los enciende. */
export async function encenderAvisos(): Promise<Permiso> {
  const p = await pedirPermiso();
  permiso.poner(p);
  cambiarPreferencias({ encendidos: true });
  return p;
}

/* Lo pendiente ---------------------------------------------------------------- */

type Filas = Parameters<typeof pendientesDe>[0];

/** Más allá de esta semana, que es lo que trae la pantalla de inicio. */
export async function leerPendientes(): Promise<Filas> {
  const hoy = hoyEnChile();
  const { data, error } = await supabase.from("gf_tareas").select("id, fecha, especie, tipo, texto").neq("estado", "completada").gte("fecha", sumarDias(hoy, -3)).lte("fecha", sumarDias(hoy, 14)).order("fecha").limit(200);
  if (error) throw new ErrorApp("No pudimos leer lo pendiente.");
  return data as Filas;
}

function usePendientes(encendidos: boolean) {
  const { sesion } = useSesion();
  return useQuery({ queryKey: ["pendientes", sesion.userId], queryFn: leerPendientes, enabled: encendidos && sesion.estado === "cuenta", staleTime: 60_000, retry: 1 });
}

/* Programar ------------------------------------------------------------------- */

let turno: Promise<unknown> = Promise.resolve();
/** De a uno: dos a la vez dejarían avisos repetidos. */
const enFila = <T,>(f: () => Promise<T>): Promise<T> => {
  const r = turno.then(f, f);
  turno = r.catch(() => {});
  return r;
};

const quitarAvisos = () => enFila(async () => { await programar([]); proximos.poner([]); });

/** Vuelve a calcular todo y reemplaza lo programado. */
export function ponerAlDia(semana: SemanaMovil, filas: Filas, deFondo = false): Promise<Aviso[]> {
  return enFila(async () => {
    await cargadas;
    const prefs = preferencias.leer()!;
    const yaAvisados = JSON.parse((await AsyncStorage.getItem(CLAVE_MANDADOS).catch(() => null)) ?? "[]") as string[];
    const ahora = new Date();
    const avisos = (await verPermiso()).dado ? avisosPorMandar({ semana, pendientes: pendientesDe(filas, semana), prefs, ahora, hoy: hoyEnChile(ahora), deFondo, yaAvisados }) : [];
    await programar(avisos);
    proximos.poner(avisos);
    const alTiro = avisos.filter((a) => a.cuando.getTime() - ahora.getTime() <= 60_000).map((a) => a.id);
    if (alTiro.length) await AsyncStorage.setItem(CLAVE_MANDADOS, JSON.stringify([...yaAvisados, ...alTiro].slice(-30))).catch(() => {});
    return avisos;
  });
}

/** Mantiene los avisos al día mientras se usa la app. Va una sola vez, en la raíz. */
export function useAvisosAlDia() {
  const { sesion } = useSesion();
  const { data: semana } = useSemana();
  const prefs = usePreferencias();
  const p = usePermisoAvisos();
  const encendidos = sesion.estado === "cuenta" && prefs?.encendidos === true && p?.dado === true;
  const { data: filas } = usePendientes(encendidos);
  const listo = prefs !== null && p !== null && sesion.estado !== "cargando";

  useEffect(() => {
    const mirar = () => void verPermiso().then(permiso.poner, () => {});
    mirar();
    // Al volver de los ajustes del teléfono, puede haber cambiado.
    const s = AppState.addEventListener("change", (e) => { if (e === "active") mirar(); });
    return () => s.remove();
  }, []);

  useEffect(() => {
    if (!listo) return;
    // Al salir de la cuenta o apagarlos no puede quedar ninguno.
    if (!encendidos) return void quitarAvisos().catch(() => {});
    if (!semana) return;
    // Varias marcas seguidas se programan una sola vez.
    const reloj = setTimeout(() => void ponerAlDia(semana, filas ?? []).catch(() => {}), 700);
    return () => clearTimeout(reloj);
  }, [listo, encendidos, prefs, semana, filas]);
}
