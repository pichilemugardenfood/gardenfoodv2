import type { Labor } from "@contrato";
import { Check } from "@/componentes/iconos";
import { Pressable, View } from "react-native";
import { NOMBRE_TIPO } from "@/logica/textos";
import { useTema } from "@/tema";
import { TIPO } from "./tipo";
import { cn } from "./ui/cn";
import { Text } from "./ui/text";

/** Botones redondos para ver una sola clase de labor. El número dice cuántas quedan. */
export function TiposDeLabor({ tipos, elegido, alElegir }: { tipos: { tipo: Labor["tipo"]; total: number; quedan: number }[]; elegido: Labor["tipo"] | null; alElegir: (t: Labor["tipo"] | null) => void }) {
  const { color } = useTema();
  return (
    <View className="flex-row justify-center gap-5">
      {tipos.map(({ tipo, quedan }) => {
        const { Icono, tinta, suave } = TIPO[tipo];
        const activo = elegido === tipo;
        return (
          <Pressable
            key={tipo}
            role="button"
            aria-pressed={activo}
            aria-label={`${NOMBRE_TIPO[tipo]}: ${quedan === 0 ? "todo listo" : quedan === 1 ? "queda 1" : `quedan ${quedan}`}`}
            onPress={() => alElegir(activo ? null : tipo)}
            className="items-center gap-2 active:scale-95"
            style={{ width: 88 }}
          >
            <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: color[activo ? tinta : suave], alignItems: "center", justifyContent: "center" }}>
              <Icono size={32} color={color[activo ? "background" : tinta]} strokeWidth={2.4} />
              <View className="border-background absolute items-center justify-center border-2" style={{ right: -4, top: -4, minWidth: 30, height: 30, borderRadius: 15, paddingHorizontal: 6, backgroundColor: color[quedan ? tinta : "primary"] }}>
                {quedan ? <Text className="font-fuerte text-background text-[15px] leading-5">{quedan}</Text> : <Check size={16} color={color["primary-foreground"]} strokeWidth={3.5} />}
              </View>
            </View>
            <Text className={cn("font-titulo text-[16px] leading-5", elegido && !activo && "text-muted-foreground")}>{NOMBRE_TIPO[tipo]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
