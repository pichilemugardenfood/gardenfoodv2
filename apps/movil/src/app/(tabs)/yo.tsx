import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Bell, ChevronRight, CloudSun, Leaf, LocateFixed, LogOut, MapPin, ShieldCheck, type LucideIcon } from "@/componentes/iconos";
import { Alert, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Hortelano } from "@/arte/Hortelano";
import { Text } from "@/componentes/ui/text";
import { nombreDelPlan, usePlan } from "@/servicios/plan";
import { useSemana } from "@/servicios/semana";
import { useSesion } from "@/servicios/sesion";
import { textoHora } from "@/logica/avisos";
import { usePermisoAvisos, usePreferencias } from "@/servicios/avisos";
import { usePermisoUbicacion } from "@/servicios/ubicacion";
import { useTema } from "@/tema";

export default function Yo() {
  const { data } = useSemana();
  const { sesion, salir } = useSesion();
  const cliente = useQueryClient();
  const { top, bottom } = useSafeAreaInsets();
  const { data: plan } = usePlan();
  const deEjemplo = sesion.estado === "ejemplo";
  const ubicacion = usePermisoUbicacion();
  const avisos = usePreferencias();
  const permisoAvisos = usePermisoAvisos();

  const cerrarSesion = () => {
    // Lo marcado sin señal solo está en el teléfono: salir lo borraría.
    const sinEnviar = cliente.getMutationCache().getAll().filter((m) => m.state.isPaused).length;
    if (sinEnviar === 0 || Platform.OS === "web") return void salir();
    Alert.alert("Hay cambios sin guardar", "Se guardan cuando vuelva la señal. Si sales ahora, se pierden.", [
      { text: "Quedarme", style: "cancel" },
      { text: "Salir igual", style: "destructive", onPress: () => void salir() },
    ]);
  };

  return (
    <ScrollView className="bg-background" contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingTop: top + 14, paddingBottom: bottom + 96, paddingHorizontal: 20, gap: 24 }}>
      <View className="items-center gap-1">
        <Hortelano animo="ganas" ancho={150} />
        <Text variant="titulo" className="mt-2 text-center">{data?.nombre ?? (deEjemplo ? "Huerto de ejemplo" : "Tu cuenta")}</Text>
        {sesion.correo ? <Text className="text-center">{sesion.correo}</Text> : null}
      </View>
      <View>
        {deEjemplo ? null : <Opcion Icono={Leaf} titulo={plan ? `Tu plan: ${nombreDelPlan(plan)}` : "Tu plan"} detalle={plan && plan.tipos !== null ? `${plan.elegidas.length} de ${plan.tipos} tipos de árbol` : "Mira lo que trae"} alTocar={() => router.push("/planes")} />}
        <Opcion Icono={MapPin} titulo="Tu comuna" detalle={data?.comuna ?? "Aún no la eliges"} alTocar={deEjemplo ? undefined : () => router.push("/comuna")} />
        {deEjemplo ? null : <Opcion Icono={Bell} titulo="Avisos" detalle={avisos?.encendidos && permisoAvisos?.dado ? `Encendidos, a las ${textoHora(avisos.hora)}` : "Apagados. Tócalos para encenderlos"} alTocar={() => router.push("/avisos")} />}
        {deEjemplo ? null : <Opcion Icono={LocateFixed} titulo="Tu ubicación en el mapa" detalle={ubicacion.dado ? "Encendida mientras usas la app. No la guardamos" : "Apagada. Tócala para encenderla"} alTocar={() => void ubicacion.cambiar()} />}
        <Opcion Icono={ShieldCheck} titulo="Privacidad" detalle="Cómo cuidamos tus datos" alTocar={() => void WebBrowser.openBrowserAsync("https://www.agrofrutal.cl/legal/privacidad")} />
        {data?.clima ? <Opcion Icono={CloudSun} titulo="El clima" detalle={`Datos de ${data.clima.credito.texto} (CC BY 4.0)`} alTocar={() => void WebBrowser.openBrowserAsync(data.clima!.credito.url)} /> : null}
        <Opcion Icono={LogOut} titulo={deEjemplo ? "Entrar con mi cuenta" : "Salir"} alTocar={cerrarSesion} />
      </View>
      <Text variant="apoyo" className="text-center">AgroFrutal by GardenFood</Text>
    </ScrollView>
  );
}

function Opcion({ Icono, titulo, detalle, alTocar }: { Icono: LucideIcon; titulo: string; detalle?: string; alTocar?: () => void }) {
  const { color } = useTema();
  return (
    <Pressable role={alTocar ? "button" : undefined} disabled={!alTocar} onPress={alTocar} className="border-border active:bg-stage min-h-[72px] flex-row items-center gap-4 border-b py-3">
      <Icono size={26} color={color.primary} strokeWidth={2.3} />
      <View className="flex-1">
        <Text variant="fila">{titulo}</Text>
        {detalle ? <Text variant="apoyo">{detalle}</Text> : null}
      </View>
      {alTocar ? <ChevronRight size={22} color={color["muted-foreground"]} /> : null}
    </Pressable>
  );
}
