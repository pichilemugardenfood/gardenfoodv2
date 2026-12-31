import type { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Hortelano, type Animo } from "@/arte/Hortelano";
import { Paisaje } from "@/arte/Paisaje";
import { useSemana } from "@/servicios/semana";
import { useSesion } from "@/servicios/sesion";
import { Button } from "./ui/button";
import { Text } from "./ui/text";

/** Pantalla sin contenido: el hortelano explica qué pasa y qué se puede hacer. */
export function Vacio({ animo, titulo, bajada, boton }: { animo: Animo; titulo: string; bajada: string; boton?: { texto: string; alTocar: () => void } | ReactNode }) {
  return (
    <View className="flex-1 items-center justify-center gap-2 px-8 py-12">
      <Hortelano animo={animo} ancho={180} />
      <Text variant="tarjeta" className="mt-4 text-center">{titulo}</Text>
      <Text className="text-center">{bajada}</Text>
      {boton && typeof boton === "object" && "alTocar" in boton ? (
        <Button className="mt-5 self-stretch" onPress={boton.alTocar}>
          <Text>{boton.texto}</Text>
        </Button>
      ) : null}
    </View>
  );
}

/** Lo que se ve mientras llega la semana, o si no llegó. Igual en todas las pestañas. */
export function SinDatos() {
  const { error, fetchStatus, refetch } = useSemana();
  const { salir } = useSesion();
  if (error && "reintentable" in error && !error.reintentable && /sesión/.test(error.message))
    return <Vacio animo="alerta" titulo="Hay que entrar de nuevo" bajada={error.message} boton={{ texto: "Entrar", alTocar: () => void salir() }} />;
  if (fetchStatus !== "fetching" && (error || fetchStatus === "paused"))
    return <Vacio animo="alerta" titulo="No pudimos traer tu semana" bajada={error?.message ?? "No hay conexión. Cuando vuelva la señal, vuelve a intentar."} boton={{ texto: "Volver a intentar", alTocar: () => void refetch() }} />;
  return <Cargando />;
}

function Cargando() {
  const { top } = useSafeAreaInsets();
  return (
    <View className="bg-background flex-1" aria-label="Cargando tu semana" role="status">
      <View style={{ height: top + 400 }}>
        <Paisaje cielo="despejado" alCerro={118} />
        <View className="flex-1 items-center justify-center">
          <Hortelano animo="ganas" ancho={146} />
          <Text variant="seccion" className="mt-2">Buscando tu semana…</Text>
        </View>
      </View>
      <View className="gap-4 p-5">
        <View className="bg-stage h-24 rounded-[32px]" />
        <View className="bg-stage h-48 rounded-[32px]" />
      </View>
    </View>
  );
}

