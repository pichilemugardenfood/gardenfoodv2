import { useEffect } from "react";
import { Platform, Pressable, View } from "react-native";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "./ui/text";

export interface Mensaje {
  id: number;
  texto: string;
  deshacer?: () => void;
}

/** Mensaje breve al pie, con «Deshacer». Se va solo; más lento si se puede deshacer. */
export function Cinta({ mensaje, alCerrar }: { mensaje: Mensaje | null; alCerrar: () => void }) {
  // En Android el contenido termina donde empieza la barra; en iPhone sigue por debajo.
  const abajo = useSafeAreaInsets().bottom;
  const bottom = Platform.OS === "android" ? 0 : abajo;
  const id = mensaje?.id;
  const espera = mensaje?.deshacer ? 6000 : 4000;
  useEffect(() => {
    if (id === undefined) return;
    const t = setTimeout(alCerrar, espera);
    return () => clearTimeout(t);
  }, [id, espera, alCerrar]);
  if (!mensaje) return null;
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 16, right: 16, bottom: bottom + 12 }}>
      <Animated.View key={mensaje.id} entering={FadeInDown.duration(220)} exiting={FadeOutDown.duration(160)}>
        <View className="bg-foreground min-h-14 flex-row items-center gap-2 rounded-2xl py-1 pr-2 pl-5" role="status" aria-live="polite">
          <Text className="text-background flex-1 py-2">{mensaje.texto}</Text>
          {mensaje.deshacer ? (
            <Pressable role="button" className="min-h-12 justify-center rounded-xl px-4 active:opacity-60" onPress={() => { mensaje.deshacer?.(); alCerrar(); }}>
              <Text className="font-titulo text-background underline">Deshacer</Text>
            </Pressable>
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
}
