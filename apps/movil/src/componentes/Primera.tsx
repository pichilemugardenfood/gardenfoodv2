import type { Labor } from "@contrato";
import { Check, ChevronRight } from "@/componentes/iconos";
import { Image } from "expo-image";
import { Pressable, useWindowDimensions, View } from "react-native";
import { frutaDe } from "@/datos/especies";
import { cuando } from "@/logica/fechas";
import { minuscula, tituloDe } from "@/logica/textos";
import { useTema } from "@/tema";
import { Agua } from "./Baldes";
import { Button } from "./ui/button";
import { Text } from "./ui/text";

/** La labor que toca ahora, en grande: qué, cuánto y un botón. Una cosa a la vez. */
export function Primera({ labor, hoy, alAbrir, alMarcar }: { labor: Labor; hoy: string; alAbrir: () => void; alMarcar: () => void }) {
  const { oscuro, color } = useTema();
  const fruta = frutaDe(labor.especie);
  // En un teléfono angosto manda el título.
  const lado = Math.min(118, useWindowDimensions().width * 0.27);
  const atrasada = labor.fecha && labor.fecha < hoy;
  const senal = labor.tipo === "sanidad" ? labor.guia[0] : undefined;
  const lugar = [labor.huerto, atrasada ? `Quedó pendiente ${cuando(labor.fecha!, hoy)}` : null].filter(Boolean).join(" · ");
  return (
    <View className="overflow-hidden rounded-[32px]" style={{ backgroundColor: fruta ? (oscuro ? fruta.oscuro : fruta.claro) : color.stage }}>
      <Pressable role="button" aria-label={`${tituloDe(labor)}. Ver cómo se hace`} onPress={alAbrir} className="gap-3 p-5 pb-4 active:opacity-90">
        <View className="flex-row gap-2">
          <View className="flex-1 gap-3">
            <View className="gap-0.5">
              <Text variant="tarjeta">{tituloDe(labor)}</Text>
              {lugar ? <Text>{lugar}</Text> : null}
            </View>
            {labor.riego ? (
              <Agua riego={labor.riego} />
            ) : senal?.mira ? (
              <View>
                <Text>Mira de cerca y busca:</Text>
                <Text variant="fila">{senal.mira}</Text>
              </View>
            ) : labor.tipo === "personalizada" ? null : (
              <Text variant="fila">{labor.tipo === "nutricion" ? `Dale ${minuscula(labor.detalle)}` : labor.detalle}</Text>
            )}
          </View>
          {fruta ? <Image source={fruta.foto} style={{ width: lado, height: lado, marginRight: -8, marginTop: -4 }} contentFit="contain" alt="" /> : null}
        </View>
        <View className="flex-row items-center gap-1">
          <Text className="font-titulo">Ver cómo se hace</Text>
          <ChevronRight size={20} color={color.foreground} strokeWidth={2.6} />
        </View>
      </Pressable>
      <View className="flex-row gap-3 px-5 pb-5">
        <Button className="flex-1" onPress={alMarcar}>
          <Check size={24} color={color["primary-foreground"]} strokeWidth={3.2} />
          <Text>¡Listo!</Text>
        </Button>
        <Button variant="outline" className="border-transparent" onPress={alAbrir} aria-label="Dejarla para otro día">
          <Text>Otro día</Text>
        </Button>
      </View>
    </View>
  );
}
