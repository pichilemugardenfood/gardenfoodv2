import type { GrupoArboles } from "@contrato";
import { Image } from "expo-image";
import { router } from "expo-router";
import { RefreshControl, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAcciones } from "@/componentes/acciones";
import { Cinta } from "@/componentes/Cinta";
import { SinDatos, Vacio } from "@/componentes/Estados";
import { Plus } from "@/componentes/iconos";
import { Button } from "@/componentes/ui/button";
import { Text } from "@/componentes/ui/text";
import { frutaDe } from "@/datos/especies";
import { etapaEnSimple } from "@/logica/etapas";
import { useSemana } from "@/servicios/semana";
import { useSesion } from "@/servicios/sesion";
import { useTirar } from "@/servicios/tirar";
import { useTema } from "@/tema";

export default function MiHuerto() {
  const { data, refetch } = useSemana();
  const { tirando, tirar } = useTirar(refetch);
  const { sesion } = useSesion();
  const { mensaje, cerrarMensaje } = useAcciones();
  const { color } = useTema();
  const { top, bottom } = useSafeAreaInsets();

  if (!data) return <SinDatos />;
  // Sin comuna no se sabe qué se da: primero se elige.
  const irAPlantar = () => router.push(data.comuna ? "/plantar" : "/comuna");
  if (data.arboles.length === 0) return (
      <View className="bg-background flex-1">
        <Vacio animo="descanso" titulo="Aún no tienes árboles" bajada="Dime cuáles tienes y te cuento cómo cuidarlos." boton={{ texto: "Plantar mi primer árbol", alTocar: irAPlantar }} />
        <Cinta mensaje={mensaje} alCerrar={cerrarMensaje} />
      </View>
    );

  const total = data.arboles.reduce((n, g) => n + g.total, 0);
  const huertos = [...new Set(data.arboles.map((g) => g.huerto))];

  return (
    <View className="bg-background flex-1">
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingTop: top + 14, paddingBottom: bottom + 96, paddingHorizontal: 20, gap: 28 }}
      refreshControl={<RefreshControl refreshing={tirando} onRefresh={tirar} tintColor={color.primary} colors={[color.primary]} progressViewOffset={top} />}
    >
      <View>
        <Text variant="titulo">Mi huerto</Text>
        <Text>{total === 1 ? "Cuidas 1 árbol" : `Cuidas ${total} árboles`}{data.comuna ? ` en ${data.comuna}` : ""}.</Text>
        {sesion.estado === "cuenta" ? (
          <Button className="mt-4" onPress={irAPlantar}>
            <Plus size={24} color={color["primary-foreground"]} strokeWidth={3} />
            <Text>Plantar otro árbol</Text>
          </Button>
        ) : null}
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
      <Cinta mensaje={mensaje} alCerrar={cerrarMensaje} />
    </View>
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
