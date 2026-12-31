import * as Location from "expo-location";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { AppState, Linking, Platform } from "react-native";
import type { Punto } from "@mapa";

/** Dónde está el teléfono y, en metros, cuánto se puede equivocar. */
export interface Aqui extends Punto { margen: number }

/**
 * Por qué no aparece el punto. `negado`: dijo que no, pero se puede volver a
 * preguntar. `cerrado`: el teléfono ya no pregunta; hay que ir a sus ajustes.
 */
export type Problema = "negado" | "cerrado" | "apagada" | "no-aparece";

/** Con más margen que esto el teléfono solo da el barrio («ubicación aproximada»). */
export const MARGEN_UTIL_M = 100;
const ESPERA_MS = 20_000;

const deLectura = (p: Location.LocationObject): Aqui => ({ lat: p.coords.latitude, lng: p.coords.longitude, margen: p.coords.accuracy ?? 0 });

/** Abre donde se arregla: el permiso de la app o la ubicación del teléfono. */
export function abrirAjustes(p: Problema) {
  if (p === "apagada" && Platform.OS === "android") return void Linking.sendIntent("android.settings.LOCATION_SOURCE_SETTINGS").catch(() => Linking.openSettings());
  if (Platform.OS !== "web") void Linking.openSettings();
}

/**
 * El punto azul. Si ya hay permiso aparece solo y sigue a la persona mientras
 * mira la pantalla; si no, espera a que ella lo pida con `buscar`. Vive en el
 * teléfono: no se guarda ni se manda a nuestro servidor.
 */
export function useUbicacion() {
  const [aqui, setAqui] = useState<Aqui | null>(null);
  /** La primera lectura: para centrar una vez sin que el mapa ande saltando. */
  const [primera, setPrimera] = useState<Aqui | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [problema, setProblema] = useState<Problema | null>(null);
  const seguimiento = useRef<Promise<Location.LocationSubscription> | null>(null);
  const alLlegar = useRef(new Set<(a: Aqui) => void>());

  const llego = (a: Aqui) => {
    setAqui(a);
    setPrimera((p) => p ?? a);
    setProblema(null);
    for (const avisar of alLlegar.current) avisar(a);
    alLlegar.current.clear();
  };

  /** Empieza a seguir (una sola vez) y entrega la primera lectura. */
  const seguir = () =>
    new Promise<Aqui>((ok, no) => {
      const reloj = setTimeout(() => no(new Error("tarde")), ESPERA_MS);
      alLlegar.current.add((a) => { clearTimeout(reloj); ok(a); });
      if (!seguimiento.current) {
        // La última que supo el teléfono sale al tiro; la del satélite la corrige.
        void Location.getLastKnownPositionAsync({ maxAge: 60_000, requiredAccuracy: MARGEN_UTIL_M }).then((p) => { if (p) llego(deLectura(p)); }, () => {});
        seguimiento.current = Location.watchPositionAsync({ accuracy: Location.Accuracy.High, timeInterval: 2000, distanceInterval: 1 }, (p) => llego(deLectura(p)));
      }
      seguimiento.current.catch((e: unknown) => { seguimiento.current = null; clearTimeout(reloj); no(e); });
    });

  const soltar = () => {
    void seguimiento.current?.then((s) => s.remove(), () => {});
    seguimiento.current = null;
  };

  /** Pide permiso si hace falta y busca. Devuelve dónde está, o null y deja dicho el `problema`. */
  const buscar = async (): Promise<Aqui | null> => {
    const falla = (p: Problema) => { setProblema(p); return null; };
    setProblema(null);
    setBuscando(true);
    try {
      const permiso = await Location.requestForegroundPermissionsAsync();
      if (!permiso.granted) return falla(permiso.canAskAgain ? "negado" : "cerrado");
      if (!(await Location.hasServicesEnabledAsync())) {
        if (Platform.OS !== "android") return falla("apagada");
        // Android ofrece prenderla ahí mismo; si dice que no, se explica.
        try { await Location.enableNetworkProviderAsync(); } catch { return falla("apagada"); }
      }
      return await seguir();
    } catch {
      soltar();
      return falla("no-aparece");
    } finally {
      setBuscando(false);
    }
  };

  /** Sin preguntar nada: solo si ya había dado permiso. */
  const siSePuede = useEffectEvent(async () => {
    try {
      if (seguimiento.current || !(await Location.getForegroundPermissionsAsync()).granted || !(await Location.hasServicesEnabledAsync())) return;
      await seguir();
    } catch {
      // Nadie lo pidió: no se molesta con un aviso.
    }
  });

  useEffect(() => {
    void siSePuede();
    // Al volver de los ajustes, el punto aparece solo.
    const s = AppState.addEventListener("change", (e) => { if (e === "active") void siSePuede(); });
    const pendiente = seguimiento;
    return () => {
      s.remove();
      void pendiente.current?.then((x) => x.remove(), () => {});
      pendiente.current = null;
    };
  }, []);

  return { aqui, primera, buscando, problema, buscar };
}

/** Si la app puede ver la ubicación, para mostrarlo y cambiarlo en «Yo». */
export function usePermisoUbicacion() {
  const [permiso, setPermiso] = useState<Location.LocationPermissionResponse | null>(null);
  useEffect(() => {
    const mirar = () => void Location.getForegroundPermissionsAsync().then(setPermiso, () => {});
    mirar();
    const s = AppState.addEventListener("change", (e) => { if (e === "active") mirar(); });
    return () => s.remove();
  }, []);
  const cambiar = async () => {
    // Ya decidido, solo se cambia en los ajustes del teléfono.
    if (permiso?.granted || permiso?.canAskAgain === false) return abrirAjustes("cerrado");
    setPermiso(await Location.requestForegroundPermissionsAsync());
  };
  return { dado: permiso?.granted ?? null, cambiar };
}
