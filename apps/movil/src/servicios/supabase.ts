import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import Constants from "expo-constants";
import { AppState, Platform } from "react-native";
import { pedir } from "./red";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const llave = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const api = process.env.EXPO_PUBLIC_API_URL || "https://www.agrofrutal.cl";
/**
 * `local`: la web corriendo con `pnpm dev` en el mismo computador que sirve la
 * app. Se usa la dirección con que el teléfono ya llegó a Expo, así no hay que
 * cambiar la IP a mano. Solo en desarrollo.
 */
const equipo = Constants.expoConfig?.hostUri?.split(":")[0];
export const API_URL = (api !== "local" ? api : __DEV__ && equipo ? `http://${equipo}:3000` : "https://www.agrofrutal.cl").replace(/\/$/, "");
/** Sin las variables la app abre igual, con el huerto de ejemplo. */
export const HAY_CUENTAS = Boolean(url && llave);

export const supabase = createClient(url || "https://sin-configurar.supabase.co", llave || "sin-configurar", {
  global: { fetch: (url, init) => pedir(url, init) },
  auth: { ...(Platform.OS !== "web" ? { storage: AsyncStorage } : {}), autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: "pkce" },
});

// Renovar la sesión solo con la app a la vista.
if (Platform.OS !== "web" && HAY_CUENTAS) {
  AppState.addEventListener("change", (estado) => {
    if (estado === "active") supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
