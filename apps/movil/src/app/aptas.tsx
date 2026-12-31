import type { EspecieParaPlantar, PlantarMovil } from "@contrato";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Vacio } from "@/componentes/Estados";
import { FotoFruta } from "@/componentes/FotoFruta";
import { ChevronRight, Lock } from "@/componentes/iconos";
import { cn } from "@/componentes/ui/cn";
import { Text } from "@/componentes/ui/text";
import { Volver } from "@/componentes/Volver";
import { useOpcionesParaPlantar } from "@/servicios/semana";
import { useTema } from "@/tema";

/** Qué árboles se dan en la zona de su huerto y por qué, como «Aptas para mi zona» en la web. */
export default function Aptas() {
  const { huerto: pedido } = useLocalSearchParams<{ huerto?: string }>();
  const [huerto, setHuerto] = useState<string | null>(pedido ?? null);
  const { data, error, isFetching, refetch } = useOpcionesParaPlantar(huerto);
  const { top, bottom } = useSafeAreaInsets();
  const de = (...que: EspecieParaPlantar["seDa"][]) => data?.especies.filter((e) => que.includes(e.seDa)) ?? [];
  return (
    <View className="bg-background flex-1" style={{ paddingTop: top + 6 }}>
      <View className="px-5"><Volver atras={null} cerrar={() => router.back()} /></View>
      {data ? (
        <ScrollView contentContainerClassName="gap-8 px-5 pt-1" contentContainerStyle={{ paddingBottom: bottom + 32 }}>
          <View>
            <Text variant="titulo">{data.comuna ? `Qué se da en ${data.comuna}` : "Qué se da en tu zona"}</Text>
            <Text>Toca un árbol para ver cómo se cuida.</Text>
          </View>
          {data.huertos.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="gap-2.5 px-5">
              {data.huertos.map((h) => (
                <Pressable key={h.id} role="radio" aria-checked={huerto === h.id} onPress={() => setHuerto(h.id)} className={cn("min-h-12 justify-center rounded-full px-5 active:scale-95", huerto === h.id ? "bg-foreground" : "bg-stage")}>
                  <Text className={cn("font-titulo", huerto === h.id && "text-background")}>{h.nombre}</Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}
          <Grupo titulo="Se dan bien" bajada="El clima les gusta." especies={de("si")} huerto={huerto} />
          <Grupo titulo="Piden más cuidado" bajada="Se puede, pero hay que ayudarlos." especies={de("riesgo", null)} huerto={huerto} />
          {data.clima && data.comuna ? <Clima comuna={data.comuna} clima={data.clima} /> : null}
          <Grupo titulo="Mejor no" bajada="El clima de aquí no les sirve." especies={de("no")} huerto={huerto} sinFicha />
        </ScrollView>
      ) : error && !isFetching ? <Vacio animo="alerta" titulo="No pudimos traer la lista" bajada={error.message} boton={{ texto: "Volver a intentar", alTocar: () => void refetch() }} /> : <Vacio animo="ganas" titulo="Mirando el clima de tu zona…" bajada="Ya casi." />}
    </View>
  );
}

function Grupo({ titulo, bajada, especies, huerto, sinFicha = false }: { titulo: string; bajada: string; especies: EspecieParaPlantar[]; huerto: string | null; sinFicha?: boolean }) {
  const { color } = useTema();
  if (especies.length === 0) return null;
  return (
    <View>
      <Text variant="seccion">{titulo} ({especies.length})</Text>
      <Text variant="apoyo" className="mb-1">{bajada}</Text>
      {especies.map((e) => {
        const nota = e.razon ?? e.descripcion;
        return (
          // Mostrar cómo se cuida lo que ahí no se da invita a plantarlo: se dice por qué y nada más, como en la web.
          <Pressable key={e.especie} role={sinFicha ? undefined : "button"} disabled={sinFicha} onPress={() => router.push(`/especie/${encodeURIComponent(e.especie)}?nombre=${encodeURIComponent(e.especieNombre)}${huerto ? `&huerto=${huerto}` : ""}`)} className={cn("border-border active:bg-stage min-h-[84px] flex-row items-center gap-4 border-b py-3", sinFicha && "opacity-70")}>
            <FotoFruta especie={e.especie} lado={60} />
            <View className="flex-1">
              <Text variant="fila">{e.especieNombre}{e.tuya ? " · Ya es tuyo" : ""}</Text>
              {nota ? <Text variant="apoyo" numberOfLines={sinFicha ? undefined : 2}>{nota}</Text> : null}
            </View>
            {sinFicha ? null : e.cerrada ? <Lock size={20} color={color["muted-foreground"]} strokeWidth={2.4} aria-label="No está en tu plan" /> : <ChevronRight size={22} color={color["muted-foreground"]} />}
          </Pressable>
        );
      })}
    </View>
  );
}

function Clima({ comuna, clima }: { comuna: string; clima: NonNullable<PlantarMovil["clima"]> }) {
  const n = (x: number) => String(Math.round(x));
  const datos = [
    ["Horas de frío", n(clima.horasFrio), "entre mayo y agosto"],
    ["Días con helada", n(clima.heladasAno), "en un año"],
    ["Lo más frío", `${n(clima.minima)}°`, "en un año normal"],
    ["Tarde de enero", `${n(clima.maximaEnero)}°`, "en promedio"],
  ];
  return (
    <View className="bg-stage gap-4 rounded-[32px] p-5">
      <View>
        <Text variant="seccion">El clima de {comuna}</Text>
        <Text variant="apoyo">Con estos números se decide qué se da y qué no.</Text>
      </View>
      <View className="flex-row flex-wrap gap-y-4">
        {datos.map(([nombre, valor, detalle]) => (
          <View key={nombre} style={{ width: "50%" }}>
            <Text>{nombre}</Text>
            <Text variant="tarjeta">{valor}</Text>
            <Text variant="apoyo">{detalle}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
