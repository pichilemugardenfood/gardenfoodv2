import type { Labor } from "@contrato";
import { Image } from "expo-image";
import { View } from "react-native";
import { frutaDe } from "@/datos/especies";
import { useTema } from "@/tema";
import { TIPO } from "./tipo";

/** La fruta sobre un fondo de su propio color. Sin especie, el ícono de la labor. */
export function FotoFruta({ especie, tipo = "personalizada", lado, className }: { especie: string | null; tipo?: Labor["tipo"]; lado: number; className?: string }) {
  const { oscuro, color } = useTema();
  const fruta = frutaDe(especie);
  const { Icono, tinta, suave } = TIPO[tipo];
  return (
    <View className={className} style={{ width: lado, height: lado, borderRadius: lado / 2, alignItems: "center", justifyContent: "center", backgroundColor: fruta ? (oscuro ? fruta.oscuro : fruta.claro) : color[suave] }}>
      {fruta ? <Image source={fruta.foto} style={{ width: lado * 0.8, height: lado * 0.8 }} contentFit="contain" alt="" /> : <Icono size={lado * 0.42} color={color[tinta]} strokeWidth={2.4} />}
    </View>
  );
}
