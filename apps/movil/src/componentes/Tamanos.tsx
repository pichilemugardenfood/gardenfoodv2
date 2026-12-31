import { Pressable, View } from "react-native";
import { Arbolito } from "@/arte/Arbolito";
import { cn } from "./ui/cn";
import { Text } from "./ui/text";

/** Los cuatro tamaños de `dim_edad`, que deciden cuánta agua pide un árbol. */
export const TAMANOS = [
  { n: 1, nombre: "Recién plantado", anos: "menos de 1 año" },
  { n: 2, nombre: "Chico", anos: "2 a 3 años" },
  { n: 3, nombre: "Mediano", anos: "4 a 5 años" },
  { n: 4, nombre: "Grande", anos: "6 años o más" },
] as const;

export function Tamanos({ elegido, alElegir }: { elegido: number | null; alElegir: (n: number | null) => void }) {
  return (
    <View className="gap-3">
      <View>
        <Text variant="seccion">¿De qué tamaño?</Text>
        <Text variant="apoyo">Un árbol chico toma menos agua. Si no sabes, sáltalo.</Text>
      </View>
      <View className="flex-row flex-wrap gap-3">
        {TAMANOS.map((t) => {
          const activo = elegido === t.n;
          return (
            <Pressable key={t.n} role="radio" aria-checked={activo} aria-label={`${t.nombre}, ${t.anos}`} onPress={() => alElegir(activo ? null : t.n)} className={cn("grow items-center rounded-3xl border-[3px] px-2 pt-2 pb-3 active:scale-[0.97]", activo ? "border-primary bg-secondary" : "border-transparent bg-stage")} style={{ flexBasis: "45%" }}>
              <Arbolito edad={t.n} />
              <Text className="font-titulo text-center">{t.nombre}</Text>
              <Text variant="apoyo">{t.anos}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
