import { router, useLocalSearchParams } from "expo-router";
import { Platform, Pressable, View } from "react-native";
import { Ficha } from "@/componentes/Ficha";
import { FotoFruta } from "@/componentes/FotoFruta";
import { Lock, X } from "@/componentes/iconos";
import { Button } from "@/componentes/ui/button";
import { Text } from "@/componentes/ui/text";
import { porQueCerrada } from "@/logica/ficha";
import { PAGOS_EN_APP } from "@/servicios/pagos";
import { useTema } from "@/tema";

/** La ficha de un tipo de árbol que aún no se tiene, para decidir si plantarlo. */
export default function PantallaEspecie() {
  const { clave, nombre, huerto } = useLocalSearchParams<{ clave: string; nombre?: string; huerto?: string }>();
  const { color } = useTema();
  return (
    <View className="bg-background flex-1">
      <Ficha
        especie={clave}
        huerto={huerto ?? null}
        edadN={null}
        cabecera={
          <View className="items-center gap-2">
            <FotoFruta especie={clave} lado={132} />
            <Text variant="titulo" className="mt-1 text-center">{nombre ?? clave}</Text>
          </View>
        }
        pie={(f) => f.cerrada ? (
          <View className="bg-stage items-center gap-3 rounded-[32px] p-5">
            <Lock size={30} color={color.foreground} strokeWidth={2.4} />
            <Text className="text-center">{porQueCerrada(f)}</Text>
            {PAGOS_EN_APP ? <Button variant="secondary" className="self-stretch" onPress={() => router.dismissTo("/planes")}><Text>Ver los planes</Text></Button> : null}
          </View>
        ) : f.seDa === "no" ? null : (
          <Button onPress={() => router.dismissTo(`/plantar?especie=${encodeURIComponent(f.especie)}${huerto ? `&huerto=${huerto}` : ""}`)}><Text>Plantar {f.especieNombre.toLocaleLowerCase("es-CL")}</Text></Button>
        )}
      />
      {Platform.OS === "ios" ? null : (
        <Pressable role="button" aria-label="Cerrar" onPress={() => router.back()} className="bg-stage absolute top-4 right-4 h-12 w-12 items-center justify-center rounded-full active:scale-95">
          <X size={24} color={color.foreground} strokeWidth={2.6} />
        </Pressable>
      )}
    </View>
  );
}
