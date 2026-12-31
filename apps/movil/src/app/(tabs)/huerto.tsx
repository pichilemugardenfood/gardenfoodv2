import type { GrupoArboles } from "@contrato";
import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import { useState } from "react";
import { Pressable, RefreshControl, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAcciones } from "@/componentes/acciones";
import { Cinta } from "@/componentes/Cinta";
import { SinDatos, Vacio } from "@/componentes/Estados";
import { ChevronRight, Map as Plano, Maximize, Plus, Sprout } from "@/componentes/iconos";
import { Mapa } from "@/componentes/Mapa";
import { Button } from "@/componentes/ui/button";
import { cn } from "@/componentes/ui/cn";
import { Text } from "@/componentes/ui/text";
import { frutaDe } from "@/datos/especies";
import { fechaCorta } from "@/logica/fechas";
import { etapaEnSimple } from "@/logica/etapas";
import { encuadrar, ZOOM_FOTO } from "@mapa";
import { cuantos, enElMapa, sinLugar, useCambiarHuerto, useMiHuerto, type Arbol, type Huerto, type MiHuerto } from "@/servicios/huerto";
import { usePlan } from "@/servicios/plan";
import { useSemana } from "@/servicios/semana";
import { useSesion } from "@/servicios/sesion";
import { useTirar } from "@/servicios/tirar";
import { useTema } from "@/tema";

export default function PantallaHuerto() {
  const { data, refetch } = useSemana();
  const { data: mio, error: sinHuerto, refetch: refetchHuerto } = useMiHuerto();
  const { tirando, tirar } = useTirar(() => Promise.all([refetch(), refetchHuerto()]));
  const { sesion } = useSesion();
  const { decir, mensaje, cerrarMensaje } = useAcciones();
  const { data: plan } = usePlan();
  const [elegido, setElegido] = useState<string | null>(null);
  const { color } = useTema();
  const { top, bottom } = useSafeAreaInsets();

  if (!data) return <SinDatos />;
  const conMapa = mio?.huertos.filter((h) => h.anillo) ?? [];
  const activo = conMapa.find((h) => h.id === elegido) ?? conMapa[0] ?? null;
  // Sin comuna no se sabe qué se da: primero se elige.
  const irAPlantar = () => router.push(!data.comuna ? "/comuna" : activo ? `/plantar?huerto=${activo.id}` : "/plantar");
  if (data.arboles.length === 0 && !activo) return (
      <View className="bg-background flex-1">
        <Vacio animo="descanso" titulo="Aún no tienes árboles" bajada="Dime cuáles tienes y te cuento cómo cuidarlos." boton={{ texto: "Plantar mi primer árbol", alTocar: irAPlantar }} />
        <Cinta mensaje={mensaje} alCerrar={cerrarMensaje} />
      </View>
    );

  const otroHuerto = () => {
    // Si no se alcanzó a saber el cupo, se deja seguir: la base lo revisa al guardar.
    const tope = plan?.huertos ?? null;
    if (tope !== null && mio && mio.huertos.length >= tope) return decir(`Tu plan trae ${tope === 1 ? "1 huerto" : `${tope} huertos`} y ya ${tope === 1 ? "lo tienes" : "los tienes"}.`);
    router.push("/marcar");
  };
  const total = data.arboles.reduce((n, g) => n + g.total, 0);
  const huertos = [...new Set(data.arboles.map((g) => g.huerto))];
  const deCuenta = sesion.estado === "cuenta";

  return (
    <View className="bg-background flex-1">
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingTop: top + 14, paddingBottom: bottom + 96, paddingHorizontal: 20, gap: 24 }}
      refreshControl={<RefreshControl refreshing={tirando} onRefresh={tirar} tintColor={color.primary} colors={[color.primary]} progressViewOffset={top} />}
    >
      <View>
        <Text variant="titulo">Mi huerto</Text>
        <Text>{total === 0 ? "Aún no tienes árboles" : total === 1 ? "Cuidas 1 árbol" : `Cuidas ${total} árboles`}{data.comuna ? ` en ${data.comuna}` : ""}.</Text>
      </View>

      <View className="gap-3">
        {conMapa.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="gap-2.5 px-5">
            {conMapa.map((h) => (
              <Pressable key={h.id} role="radio" aria-checked={activo?.id === h.id} onPress={() => setElegido(h.id)} className={cn("min-h-12 justify-center rounded-full px-5 active:scale-95", activo?.id === h.id ? "bg-foreground" : "bg-stage")}>
                <Text className={cn("font-titulo", activo?.id === h.id && "text-background")}>{h.nombre}</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
        {mio && activo ? <MapaChico datos={mio} huerto={activo} grupos={data.arboles} conFoto={deCuenta} /> : mio && deCuenta ? (
          <SinMapa ir={!data.comuna ? "/comuna" : mio.huertos[0] ? `/marcar?huerto=${mio.huertos[0].id}` : "/marcar"} />
        ) : sinHuerto ? (
          <Text className="bg-stage rounded-3xl p-5">No pudimos traer tu mapa. Revisa tu conexión y desliza hacia abajo.</Text>
        ) : mio ? null : (
          <View className="bg-stage rounded-[32px]" style={{ height: 340 }} role="status" aria-label="Cargando tu mapa" />
        )}
        {deCuenta ? (
          <Button variant={activo ? "default" : "secondary"} onPress={irAPlantar}>
            <Plus size={24} color={color[activo ? "primary-foreground" : "secondary-foreground"]} strokeWidth={3} />
            <Text>{total === 0 ? "Plantar mi primer árbol" : "Plantar otro árbol"}</Text>
          </Button>
        ) : null}
        {deCuenta && activo ? (
          <Button variant="ghost" onPress={otroHuerto}><Plano size={22} color={color.foreground} strokeWidth={2.4} /><Text>Dibujar otro huerto</Text></Button>
        ) : null}
        {deCuenta && data.comuna ? (
          <Pressable role="button" onPress={() => router.push(activo ? `/aptas?huerto=${activo.id}` : "/aptas")} className="bg-secondary min-h-16 flex-row items-center gap-4 rounded-3xl px-5 py-3 active:scale-[0.98]">
            <Sprout size={28} color={color["secondary-foreground"]} strokeWidth={2.4} />
            <Text variant="fila" className="text-secondary-foreground flex-1">¿Qué más se da aquí?</Text>
            <ChevronRight size={22} color={color["secondary-foreground"]} strokeWidth={2.6} />
          </Pressable>
        ) : null}
      </View>

      {huertos.map((h) => (
        <View key={h ?? "sin"} className="gap-3">
          <Text variant="seccion">{huertos.length > 1 ? (h ?? "Sin huerto asignado") : "Tus árboles"}</Text>
          <View className="flex-row flex-wrap gap-3">
            {data.arboles.filter((g) => g.huerto === h).map((g) => (
              <Ficha key={`${g.huertoId}${g.especie}`} grupo={g} arboles={mio?.arboles.filter((a) => a.especie === g.especie && a.huertoId === g.huertoId) ?? []} />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
      <Cinta mensaje={mensaje} alCerrar={cerrarMensaje} />
    </View>
  );
}

/** El huerto completo, con cada árbol en su lugar. Se toca un árbol o se abre en grande. */
function MapaChico({ datos, huerto, grupos, conFoto }: { datos: MiHuerto; huerto: Huerto; grupos: GrupoArboles[]; conFoto: boolean }) {
  const { width } = useWindowDimensions();
  const { decir } = useAcciones();
  const { ubicar } = useCambiarHuerto(decir);
  const { color } = useTema();
  const medida = { ancho: Math.min(width - 40, 640), alto: Math.min(width * 0.92, 420) };
  const camara = encuadrar(huerto.anillo!, medida, 44);
  const faltan = cuantos(sinLugar(datos, huerto.id));
  const abrir = () => router.push(`/mapa?huerto=${huerto.id}`);
  return (
    <View className="gap-3">
      <View className="self-center overflow-hidden rounded-[32px]" style={{ width: medida.ancho }}>
        <Pressable role="button" aria-label="Ver el mapa en grande" onPress={abrir}>
          {/* En un huerto chico la foto, tan de cerca, es una mancha: ahí se dibuja. */}
          <Mapa medida={medida} camara={camara} foto={conFoto && camara.zoom <= ZOOM_FOTO + 1.6} anillo={huerto.anillo} arboles={enElMapa(datos, huerto.id)} nombreDe={(e) => grupos.find((g) => g.especie === e)?.especieNombre ?? e} alTocar={(a) => router.push(`/arbol/${a.id}`)} />
        </Pressable>
        <Pressable role="button" aria-label="Abrir el mapa" onPress={abrir} className="bg-background absolute top-3 right-3 h-12 w-12 items-center justify-center rounded-full active:scale-95">
          <Maximize size={22} color={color.foreground} strokeWidth={2.6} />
        </Pressable>
      </View>
      {faltan > 0 ? (
        <View className="bg-secondary flex-row items-center gap-3 rounded-3xl py-3 pr-3 pl-5">
          <Text className="text-secondary-foreground flex-1">{faltan === 1 ? "Te falta 1 árbol en el mapa." : `Te faltan ${faltan} árboles en el mapa.`}</Text>
          <Button size="sm" disabled={ubicar.isPending} onPress={() => ubicar.mutate(huerto, { onSuccess: () => router.push(`/mapa?huerto=${huerto.id}&mover=1`) })}><Text>{ubicar.isPending ? "Poniendo…" : faltan === 1 ? "Ponerlo" : "Ponerlos"}</Text></Button>
        </View>
      ) : null}
    </View>
  );
}

function SinMapa({ ir }: { ir: Href }) {
  const { color } = useTema();
  return (
    <View className="bg-secondary items-center gap-2 rounded-[32px] px-5 pt-6 pb-5">
      <Plano size={52} color={color["secondary-foreground"]} strokeWidth={1.9} />
      <Text variant="seccion" className="text-secondary-foreground text-center">Haz el mapa de tu huerto</Text>
      <Text className="text-secondary-foreground text-center">Mira tu casa desde el cielo, marca tu huerto y pon cada árbol en su lugar.</Text>
      <Button className="mt-3 self-stretch" onPress={() => router.push(ir)}><Text>Hacer mi mapa</Text></Button>
    </View>
  );
}

function Ficha({ grupo, arboles }: { grupo: GrupoArboles; arboles: Arbol[] }) {
  const { oscuro, color } = useTema();
  const { width } = useWindowDimensions();
  const fruta = frutaDe(grupo.especie);
  // Dos por fila en un teléfono; más si es una tablet.
  const columnas = Math.max(2, Math.floor((width - 28) / 200));
  const ancho = (width - 40 - 12 * (columnas - 1)) / columnas;
  // Mientras llega el huerto la lista está vacía.
  const primero = arboles[0]?.id;
  const fechas = arboles.map((a) => a.plantado).filter((f) => f !== null).sort();
  return (
    <Pressable role="button" disabled={!primero} onPress={() => router.push(`/arbol/${primero}`)} className="overflow-hidden rounded-[28px] p-4 active:scale-[0.97]" style={{ width: ancho, backgroundColor: fruta ? (oscuro ? fruta.oscuro : fruta.claro) : color.stage }}>
      {fruta ? <Image source={fruta.foto} style={{ width: "100%", aspectRatio: 1.15 }} contentFit="contain" alt="" /> : null}
      <Text variant="seccion" className="mt-2">{grupo.especieNombre}</Text>
      <Text>{grupo.total === 1 ? "1 árbol" : `${grupo.total} árboles`}</Text>
      {fechas.length ? <Text className="text-[15px] leading-5">Desde {fechaCorta(fechas[0])}</Text> : null}
      {grupo.etapa ? <Text className="text-[15px] leading-5">{etapaEnSimple(grupo.etapa)}</Text> : null}
      {primero ? (
        <View className="mt-2 flex-row items-center">
          <Text className="font-titulo flex-1 text-[15px] leading-5">Ver su ficha</Text>
          <ChevronRight size={20} color={color.foreground} strokeWidth={2.6} />
        </View>
      ) : null}
    </Pressable>
  );
}
