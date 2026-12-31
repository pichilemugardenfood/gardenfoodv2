import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { focusManager, onlineManager, QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import * as Network from "expo-network";
import { useEffect, type ReactNode } from "react";
import { AppState, Platform } from "react-native";
import { configurarCambios } from "./semana";

const SEMANA_MS = 7 * 86_400_000;

const cliente = new QueryClient({ defaultOptions: { queries: { gcTime: SEMANA_MS }, mutations: { gcTime: SEMANA_MS } } });
configurarCambios(cliente);

/** La última semana y los cambios sin enviar viven en el teléfono: en el huerto no siempre hay señal. */
const guardado = createAsyncStoragePersister({ storage: AsyncStorage, key: "agrofrutal-v1" });

if (Platform.OS !== "web") {
  onlineManager.setEventListener((avisar) => {
    const s = Network.addNetworkStateListener((e) => avisar(e.isConnected !== false));
    void Network.getNetworkStateAsync().then((e) => avisar(e.isConnected !== false)).catch(() => {});
    return () => s.remove();
  });
}

export function ProveedorConsultas({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (Platform.OS === "web") return;
    const s = AppState.addEventListener("change", (e) => focusManager.setFocused(e === "active"));
    return () => s.remove();
  }, []);
  return (
    <PersistQueryClientProvider
      client={cliente}
      persistOptions={{
        persister: guardado,
        maxAge: SEMANA_MS,
        dehydrateOptions: { shouldDehydrateQuery: (q) => // Ni el ejemplo ni los cobros: un precio guardado puede ser viejo.
          q.state.status === "success" && !q.queryKey.includes("ejemplo") && !["cobros", "pago"].includes(String(q.queryKey[0])) },
      }}
      onSuccess={() => void cliente.resumePausedMutations().then(() => cliente.invalidateQueries({ queryKey: ["semana"] }))}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
