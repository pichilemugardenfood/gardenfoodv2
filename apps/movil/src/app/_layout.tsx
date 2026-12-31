import "../global.css";

import { Gabarito_500Medium } from "@expo-google-fonts/gabarito/500Medium";
import { Gabarito_700Bold } from "@expo-google-fonts/gabarito/700Bold";
import { Gabarito_800ExtraBold } from "@expo-google-fonts/gabarito/800ExtraBold";
import { useFonts } from "expo-font";
import { router, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect } from "react";
import { ProveedorAcciones } from "@/componentes/acciones";
import { useAvisoTocado } from "@/servicios/avisador";
import { useAvisosAlDia } from "@/servicios/avisos";
import { ProveedorConsultas } from "@/servicios/consultas";
import { ProveedorSesion, useSesion } from "@/servicios/sesion";
import { useTema } from "@/tema";

void SplashScreen.preventAutoHideAsync();

export default function Raiz() {
  return (
    <ProveedorConsultas>
      <ProveedorSesion>
        <ProveedorAcciones>
          <Pantallas />
        </ProveedorAcciones>
      </ProveedorSesion>
    </ProveedorConsultas>
  );
}

function Pantallas() {
  const [listas, error] = useFonts({ Gabarito_500Medium, Gabarito_700Bold, Gabarito_800ExtraBold });
  const { sesion } = useSesion();
  const { color, oscuro } = useTema();
  useAvisosAlDia();
  const lista = (listas || Boolean(error)) && sesion.estado !== "cargando";

  useEffect(() => {
    if (lista) void SplashScreen.hideAsync();
  }, [lista]);

  if (!lista) return null;
  const adentro = sesion.estado === "cuenta" || sesion.estado === "ejemplo";
  return (
    <>
      {sesion.estado === "cuenta" ? <AlTocarUnAviso /> : null}
      <StatusBar style={oscuro ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.background } }}>
        <Stack.Protected guard={adentro}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="labor/[id]"
            options={{ presentation: "formSheet", // Un solo alto: con varios, Android dibuja el pie (el botón «¡Listo!») fuera de la vista.
              sheetAllowedDetents: [0.92], sheetGrabberVisible: true, sheetCornerRadius: 32, contentStyle: { backgroundColor: color.background } }}
          />
          <Stack.Screen
            name="arbol/[id]"
            options={{ presentation: "formSheet", sheetAllowedDetents: [0.92], sheetGrabberVisible: true, sheetCornerRadius: 32, contentStyle: { backgroundColor: color.background } }}
          />
          <Stack.Screen
            name="especie/[clave]"
            options={{ presentation: "formSheet", sheetAllowedDetents: [0.92], sheetGrabberVisible: true, sheetCornerRadius: 32, contentStyle: { backgroundColor: color.background } }}
          />
          <Stack.Screen name="mapa" options={{ presentation: "fullScreenModal" }} />
          <Stack.Screen name="leccion/[id]" options={{ presentation: "fullScreenModal" }} />
          <Stack.Screen
            name="comuna"
            options={{ presentation: "modal", headerShown: true, title: "Tu comuna", headerStyle: { backgroundColor: color.background }, headerTintColor: color.foreground, headerTitleStyle: { fontFamily: "Gabarito_700Bold" }, headerShadowVisible: false }}
          />
        </Stack.Protected>
        <Stack.Protected guard={sesion.estado === "cuenta"}>
          <Stack.Screen name="plantar" options={{ presentation: "fullScreenModal" }} />
          <Stack.Screen name="aptas" options={{ presentation: "fullScreenModal" }} />
          <Stack.Screen name="marcar" options={{ presentation: "fullScreenModal", gestureEnabled: false }} />
          <Stack.Screen name="avisos" options={{ presentation: "fullScreenModal" }} />
          <Stack.Screen name="planes" options={{ presentation: "fullScreenModal" }} />
          <Stack.Screen
            name="contratar/[plan]"
            options={{ presentation: "formSheet", sheetAllowedDetents: [0.92], sheetGrabberVisible: true, sheetCornerRadius: 32, contentStyle: { backgroundColor: color.background } }}
          />
          <Stack.Screen name="pago" options={{ presentation: "fullScreenModal", gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!adentro}>
          <Stack.Screen name="(afuera)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

/** Todo aviso lleva a «Mi semana»: ahí está lo que dijo. */
function AlTocarUnAviso() {
  useAvisoTocado(useCallback(() => router.navigate("/"), []));
  return null;
}
