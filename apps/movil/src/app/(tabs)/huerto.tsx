import type { GrupoArboles } from "@contrato";
import { Image } from "expo-image";
import { RefreshControl, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SinDatos, Vacio } from "@/componentes/Estados";
import { Text } from "@/componentes/ui/text";
import { frutaDe } from "@/datos/especies";
import { etapaEnSimple } from "@/logica/etapas";
import { useSemana } from "@/servicios/semana";
import { useTema } from "@/tema";

export default function MiHuerto() {
  const { data, isRefetching, refetch } = useSemana();
  const { color } = useTema();
  const { top, bottom } = useSafeAreaInsets();

  if (!data) return <SinDatos />;
  if (data.arboles.length === 0) return <Vacio animo="descanso" titulo="Aún no tienes árboles" bajada="Por ahora se plantan en agrofrutal.cl. Apenas lo hagas, aparecen aquí." />;

  const total = data.arboles.reduce((n, g) => n + g.total, 0);
  const huertos = [...new Set(data.arboles.map((g) => g.huerto))];

  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingTop: top + 14, paddingBottom: bottom + 96, paddingHorizontal: 20, gap: 28 }}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={color.primary} colors={[color.primary]} progressViewOffset={top} />}
    >
      <View>
        <Text variant="titulo">Mi huerto</Text>
        <Text>{total === 1 ? "Cuidas 1 árbol" : `Cuidas ${total} árboles`}{data.comuna ? ` en ${data.comuna}` : ""}.</Text>
      </View>
      {huertos.map((h) => (
        <View key={h ?? "sin"} className="gap-3">
          {huertos.length > 1 || h ? <Text variant="seccion">{h ?? "Sin huerto asignado"}</Text> : null}
          <View className="flex-row flex-wrap gap-3">
            {data.arboles.filter((g) => g.huerto === h).map((g) => (
              <Ficha key={`${g.huertoId}${g.especie}`} grupo={g} />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

function Ficha({ grupo }: { grupo: GrupoArboles }) {
  const { oscuro, color } = useTema();
  const { width } = useWindowDimensions();
  const fruta = frutaDe(grupo.especie);
  // Dos por fila en un teléfono; más si es una tablet.
  const columnas = Math.max(2, Math.floor((width - 28) / 200));
  const ancho = (width - 40 - 12 * (columnas - 1)) / columnas;
  return (
    <View accessible className="overflow-hidden rounded-[28px] p-4" style={{ width: ancho, backgroundColor: fruta ? (oscuro ? fruta.oscuro : fruta.claro) : color.stage }}>
      {fruta ? <Image source={fruta.foto} style={{ width: "100%", aspectRatio: 1.15 }} contentFit="contain" alt="" /> : null}
      <Text variant="seccion" className="mt-2">{grupo.especieNombre}</Text>
      <Text>{grupo.total === 1 ? "1 árbol" : `${grupo.total} árboles`}</Text>
      {grupo.etapa ? <Text className="text-[15px] leading-5">{etapaEnSimple(grupo.etapa)}</Text> : null}
    </View>
  );
}
