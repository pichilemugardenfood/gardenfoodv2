import type { IconoClima, Labor } from "@contrato";
import { router } from "expo-router";
import { ChevronDown, CloudFog, CloudRain, Cloudy, MapPin, Plus, Snowflake, Sun, WifiOff } from "@/componentes/iconos";
import { useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Corona } from "@/arte/Corona";
import { Hortelano, type Animo } from "@/arte/Hortelano";
import { cieloDe, Paisaje } from "@/arte/Paisaje";
import { useAcciones } from "@/componentes/acciones";
import { AvisoClima } from "@/componentes/AvisoClima";
import { Cinta } from "@/componentes/Cinta";
import { InvitaAvisos } from "@/componentes/InvitaAvisos";
import { SinDatos } from "@/componentes/Estados";
import { FilaLabor } from "@/componentes/FilaLabor";
import { Primera } from "@/componentes/Primera";
import { TiposDeLabor } from "@/componentes/TiposDeLabor";
import { Button } from "@/componentes/ui/button";
import { Text } from "@/componentes/ui/text";
import { hoyEnChile, sumarDias } from "@/logica/fechas";
import { avancePorTipo, hechas as soloHechas, porHacer } from "@/logica/labores";
import { fraseDeLaSemana } from "@/logica/textos";
import { useSemana } from "@/servicios/semana";
import { useSesion } from "@/servicios/sesion";
import { useTirar } from "@/servicios/tirar";
import { useTema } from "@/tema";

const A_LA_VISTA = 4;
const abrir = (l: Labor) => router.push({ pathname: "/labor/[id]", params: { id: l.id } });

export default function MiSemana() {
  const { data, refetch, fetchStatus } = useSemana();
  const { tirando, tirar } = useTirar(refetch);
  const { sesion, salir } = useSesion();
  const { mensaje, cerrarMensaje, brincos, terminar, desmarcar } = useAcciones();
  const { color, paisaje, oscuro } = useTema();
  const { top, bottom } = useSafeAreaInsets();
  const [tipo, setTipo] = useState<Labor["tipo"] | null>(null);
  const [todas, setTodas] = useState(false);

  if (!data) return <SinDatos />;

  const hoy = hoyEnChile();
  const { labores, clima } = data;
  const [primera, ...resto] = porHacer(labores, hoy);
  const hechas = soloHechas(labores);
  // Los botones redondos filtran lo que viene después de la primera.
  const tipos = avancePorTipo(labores.filter((l) => l !== primera));
  const elegido = tipos.some((t) => t.tipo === tipo) ? tipo : null;
  const filtradas = elegido ? resto.filter((l) => l.tipo === elegido) : resto;
  const aLaVista = todas ? filtradas : filtradas.slice(0, A_LA_VISTA);

  const frase = fraseDeLaSemana(hechas.length, labores.length, data.arboles.length);
  // La copia guardada puede tener días que ya pasaron.
  const aviso = clima?.avisos.map((a) => ({ ...a, fechas: a.fechas.filter((f) => f >= hoy) })).find((a) => a.fechas.length > 0);
  const deHoy = clima?.dias.find((d) => d.fecha === hoy);
  const heladaCerca = aviso?.tipo === "helada" && aviso.fechas.some((f) => f <= sumarDias(hoy, 2));
  const animo: Animo = heladaCerca && primera ? "alerta" : labores.length === 0 ? "descanso" : !primera ? "feliz" : "ganas";
  const ALTO_CERRO = 104;

  return (
    <View className="bg-background flex-1">
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ paddingBottom: bottom + 96 }}
        refreshControl={<RefreshControl refreshing={tirando} onRefresh={tirar} tintColor={color.primary} colors={[color.primary]} progressViewOffset={top} />}
      >
        <View style={{ paddingTop: top + 14 }}>
          <Paisaje cielo={cieloDe(deHoy?.icono)} alCerro={ALTO_CERRO} />
          <View className="flex-row items-start justify-between gap-3 px-5">
            <View className="flex-1">
              <Text variant="titulo" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.65}>{data.nombre ? `Hola, ${data.nombre}` : "¡Hola!"}</Text>
              {data.comuna ? (
                <View className="mt-0.5 flex-row items-center gap-1">
                  <MapPin size={17} color={color.foreground} strokeWidth={2.4} />
                  <Text>{data.comuna}</Text>
                </View>
              ) : null}
            </View>
            {deHoy ? (
              <View className="items-end" accessible aria-label={`Hoy: ${deHoy.etiqueta}, máxima de ${deHoy.max} grados`}>
                <View className="flex-row items-center gap-1.5">
                  <IconoCielo icono={deHoy.icono} color={color.foreground} />
                  <Text className="font-fuerte text-[28px] leading-9">{deHoy.max}°</Text>
                </View>
                <Text className="text-[15px] leading-5">{deHoy.etiqueta}</Text>
              </View>
            ) : null}
          </View>
          <View className="-mt-3 items-center">
            <Corona ancho={226} hechas={hechas.length} total={labores.length} apagada={oscuro ? "#ffffff26" : "#ffffffb8"}>
              <View style={{ marginTop: 6 }}>
                <Hortelano animo={animo} ancho={146} salto={brincos} />
              </View>
            </Corona>
          </View>
          <View className="items-center px-6 pb-5" style={{ minHeight: ALTO_CERRO - 8, justifyContent: "center" }}>
            <Text variant="tarjeta" className="text-center text-white">{frase.titulo}</Text>
            <Text className="text-center text-white">{frase.bajada}</Text>
          </View>
        </View>

        <View className="gap-7 px-5 pt-5">
          {sesion.estado === "ejemplo" ? (
            <View className="bg-secondary flex-row items-center gap-3 rounded-3xl py-2 pr-2 pl-5">
              <Text className="text-secondary-foreground flex-1">Es un huerto de ejemplo.</Text>
              <Button size="sm" onPress={() => void salir()}>
                <Text>Usar el mío</Text>
              </Button>
            </View>
          ) : fetchStatus === "paused" ? (
            <View className="flex-row items-center gap-2" role="status">
              <WifiOff size={20} color={color["muted-foreground"]} />
              <Text variant="apoyo" className="flex-1">Sin señal. Puedes seguir marcando: se guarda cuando vuelva.</Text>
            </View>
          ) : null}

          {!data.comuna ? (
            <View className="bg-secondary gap-3 rounded-[32px] p-5">
              <Text variant="seccion">¿Dónde está tu huerto?</Text>
              <Text>Con tu comuna sabemos cuánta agua piden tus árboles y si viene una helada.</Text>
              <Button onPress={() => router.push("/comuna")}>
                <Text>Elegir mi comuna</Text>
              </Button>
            </View>
          ) : null}

          {data.comuna && data.arboles.length === 0 && labores.length === 0 ? (
            <Button onPress={() => router.push("/plantar")}>
              <Plus size={24} color={color["primary-foreground"]} strokeWidth={3} />
              <Text>Plantar mi primer árbol</Text>
            </Button>
          ) : null}

          {sesion.estado === "cuenta" && data.comuna && data.arboles.length > 0 ? <InvitaAvisos hoy={hoy} /> : null}

          {aviso ? <AvisoClima aviso={aviso} hoy={hoy} /> : null}

          {primera ? <Primera key={primera.id} labor={primera} hoy={hoy} alAbrir={() => abrir(primera)} alMarcar={() => terminar(primera)} /> : null}

          {resto.length > 0 ? (
            <View>
              <Text variant="seccion" className="mb-4">Después</Text>
              {tipos.length > 1 ? (
                <View className="mb-3">
                  <TiposDeLabor tipos={tipos} elegido={elegido} alElegir={(t) => { setTipo(t); setTodas(false); }} />
                </View>
              ) : null}
              {aLaVista.map((l) => (
                <FilaLabor key={l.id} labor={l} hoy={hoy} alAbrir={() => abrir(l)} alMarcar={() => terminar(l)} />
              ))}
              {elegido && filtradas.length === 0 ? <Text className="py-4 text-center">Aquí no queda nada. ¡Buen trabajo!</Text> : null}
              {filtradas.length > aLaVista.length ? (
                <Button variant="ghost" size="sm" className="mt-1" onPress={() => setTodas(true)}>
                  <Text>Ver {filtradas.length - aLaVista.length} más</Text>
                  <ChevronDown size={20} color={color.foreground} strokeWidth={2.6} />
                </Button>
              ) : null}
            </View>
          ) : null}

          {hechas.length > 0 ? (
            <View>
              <Text variant="seccion" className="mb-1">Ya lo hiciste</Text>
              {hechas.map((l) => (
                <FilaLabor key={l.id} labor={l} hoy={hoy} alAbrir={() => abrir(l)} alMarcar={() => desmarcar(l)} />
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
      {/* La hora y la batería se leen también con la lista encima. */}
      <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: top, backgroundColor: paisaje[cieloDe(deHoy?.icono)] }} />
      <Cinta mensaje={mensaje} alCerrar={cerrarMensaje} />
    </View>
  );
}

function IconoCielo({ icono, color }: { icono: IconoClima; color: string }) {
  const p = { size: 28, color, strokeWidth: 2.3 };
  if (icono === "sol" || icono === "mayormente-sol") return <Sun {...p} />;
  if (icono === "parcial-nublado" || icono === "nublado") return <Cloudy {...p} />;
  if (icono === "niebla") return <CloudFog {...p} />;
  if (icono === "nieve" || icono === "granizo") return <Snowflake {...p} />;
  return <CloudRain {...p} />;
}
