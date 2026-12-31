import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAcciones } from "@/componentes/acciones";
import { AvisoUbicacion } from "@/componentes/AvisoUbicacion";
import { Cinta } from "@/componentes/Cinta";
import { LocateFixed, Maximize, Minus, Move, Plus, X, type LucideIcon } from "@/componentes/iconos";
import { Mapa } from "@/componentes/Mapa";
import { Button } from "@/componentes/ui/button";
import { cn } from "@/componentes/ui/cn";
import { Text } from "@/componentes/ui/text";
import { encuadrar, metros, moverCamara, textoArea, textoDistancia, ZOOM_FOTO, type Camara } from "@mapa";
import { cuantos, enElMapa, sinLugar, useCambiarHuerto, useMiHuerto } from "@/servicios/huerto";
import { useSemana } from "@/servicios/semana";
import { useSesion } from "@/servicios/sesion";
import { MARGEN_UTIL_M, useUbicacion } from "@/servicios/ubicacion";
import { useTema } from "@/tema";

/** Más lejos que esto, mostrar a la persona y su huerto juntos no sirve de nada. */
const CERCA_M = 2000;

/** El mapa en grande: mirar, tocar un árbol o llevarlo a su lugar. */
export default function PantallaMapa() {
  const p = useLocalSearchParams<{ huerto: string; mover?: string; nuevo?: string }>();
  // Si se vuelve aquí a mover otro árbol, se parte de nuevo.
  return <EnGrande key={`${p.huerto}${p.mover}${p.nuevo}`} id={p.huerto} mover={p.mover === "1"} nuevo={p.nuevo ?? null} />;
}

function EnGrande({ id, mover, nuevo }: { id: string; mover: boolean; nuevo: string | null }) {
  const { data } = useMiHuerto();
  const { data: semana } = useSemana();
  const { sesion } = useSesion();
  const { decir, mensaje, cerrarMensaje } = useAcciones();
  const { editar, ubicar } = useCambiarHuerto(decir);
  const { color } = useTema();
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const [pie, setPie] = useState(170);
  const [moviendo, setMoviendo] = useState(mover);
  const [movida, setCamara] = useState<Camara | null>(null);
  const [vista, setVista] = useState<"foto" | "dibujo" | null>(null);
  const { aqui, buscando, problema, buscar } = useUbicacion();

  const huerto = data?.huertos.find((h) => h.id === id);
  if (!data || !huerto?.anillo) return <View className="bg-background flex-1" />;
  const deCuenta = sesion.estado === "cuenta";
  const medida = { ancho: width, alto: Math.max(200, height - pie + 32) };
  const entero = encuadrar(huerto.anillo, medida, Math.max(56, top + 30));
  const camara = movida ?? entero;
  const foto = deCuenta && (vista ?? (entero.zoom <= ZOOM_FOTO + 1.6 ? "foto" : "dibujo")) === "foto";
  const arboles = enElMapa(data, huerto.id);
  const faltan = cuantos(sinLugar(data, huerto.id));
  const dondeEstoy = async () => {
    const yo = aqui ?? (await buscar());
    if (!yo) return;
    const lejos = metros(yo, entero.centro);
    if (lejos > CERCA_M) return decir(`Estás a ${textoDistancia(lejos)} de este huerto.`);
    setCamara(encuadrar([...huerto.anillo!, [yo.lng, yo.lat]], medida, Math.max(56, top + 30)));
    if (yo.margen > MARGEN_UTIL_M) decir("Tu teléfono no sabe bien dónde estás. Prende la «ubicación precisa».");
  };
  const nombreDe = (e: string) => semana?.arboles.find((g) => g.especie === e)?.especieNombre ?? e;

  return (
    <View className="bg-background flex-1">
      <Mapa
        medida={medida}
        camara={camara}
        alMirar={setCamara}
        tapado={32}
        foto={foto}
        anillo={huerto.anillo}
        aqui={deCuenta ? aqui : null}
        arboles={arboles}
        nombreDe={nombreDe}
        destacado={moviendo ? nuevo : null}
        alTocar={(a) => router.push(`/arbol/${a.id}`)}
        alSoltar={moviendo ? (a, pos) => {
          const antes = a.pos;
          editar.mutate({ id: a.id, cambio: { pos } });
          decir(`Moviste tu ${nombreDe(a.especie).toLocaleLowerCase("es-CL")}.`, () => editar.mutate({ id: a.id, cambio: { pos: antes } }));
        } : undefined}
      />
      <View pointerEvents="box-none" className="absolute right-4 left-4 flex-row justify-between" style={{ top: top + 10 }}>
        <Redondo Icono={X} nombre="Cerrar el mapa" alTocar={() => router.back()} />
        <View className="gap-2.5">
          <Redondo Icono={Plus} nombre="Acercar" alTocar={() => setCamara(moverCamara(camara, medida, 0, 0, 1.6))} />
          <Redondo Icono={Minus} nombre="Alejar" alTocar={() => setCamara(moverCamara(camara, medida, 0, 0, 1 / 1.6))} />
          <Redondo Icono={Maximize} nombre="Ver todo el huerto" alTocar={() => setCamara(null)} />
          {deCuenta ? <Redondo Icono={LocateFixed} nombre="Ver dónde estoy" ocupado={buscando} activo={Boolean(aqui)} alTocar={() => void dondeEstoy()} /> : null}
        </View>
      </View>

      <View onLayout={(e) => setPie(e.nativeEvent.layout.height)} className="bg-background absolute right-0 bottom-0 left-0 gap-4 rounded-t-[32px] px-5 pt-5" style={{ paddingBottom: bottom + 14 }}>
        <View className="flex-row items-center gap-3">
          <View className="flex-1">
            <Text variant="seccion">{moviendo ? "Arrastra cada árbol a su lugar" : huerto.nombre}</Text>
            <Text variant="apoyo">{moviendo ? "Con el dedo encima, llévalo hasta donde está." : `${textoArea(huerto.superficie)} · ${arboles.length === 1 ? "1 árbol" : `${arboles.length} árboles`}`}</Text>
          </View>
          {deCuenta && !moviendo ? (
            <View className="bg-stage flex-row rounded-full p-1" role="radiogroup" aria-label="Cómo se ve el mapa">
              {(["foto", "dibujo"] as const).map((v) => {
                const activo = foto === (v === "foto");
                return (
                  <Pressable key={v} role="radio" aria-checked={activo} onPress={() => setVista(v)} className={cn("min-h-11 justify-center rounded-full px-4", activo && "bg-foreground")}>
                    <Text className={cn("font-titulo text-[15px]", activo && "text-background")}>{v === "foto" ? "Foto" : "Dibujo"}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>
        {problema ? <AvisoUbicacion problema={problema} alReintentar={() => void dondeEstoy()} /> : null}
        {moviendo ? (
          <Button onPress={() => setMoviendo(false)}><Text>Ya están en su lugar</Text></Button>
        ) : (
          <View className="flex-row gap-3">
            {faltan > 0 ? (
              <Button className="flex-1" disabled={ubicar.isPending} onPress={() => ubicar.mutate(huerto, { onSuccess: () => setMoviendo(true) })}><Text>{faltan === 1 ? "Poner el que falta" : `Poner los ${faltan} que faltan`}</Text></Button>
            ) : (
              <>
                {arboles.length ? <Button variant="secondary" className="flex-1 px-3" onPress={() => setMoviendo(true)}><Move size={22} color={color["secondary-foreground"]} strokeWidth={2.6} /><Text>Mover</Text></Button> : null}
                {deCuenta ? <Button className="flex-1 px-3" onPress={() => router.replace(`/plantar?huerto=${huerto.id}`)}><Plus size={22} color={color["primary-foreground"]} strokeWidth={3} /><Text>Plantar</Text></Button> : null}
              </>
            )}
          </View>
        )}
        {deCuenta && !moviendo ? (
          <Pressable role="button" onPress={() => router.replace(`/marcar?huerto=${huerto.id}`)} className="-my-2 min-h-12 items-center justify-center active:opacity-60"><Text className="font-titulo text-primary">Cambiar el borde de mi huerto</Text></Pressable>
        ) : null}
      </View>
      <View pointerEvents="box-none" className="absolute right-0 left-0" style={{ bottom: pie, height: 90 }}><Cinta mensaje={mensaje} alCerrar={cerrarMensaje} /></View>
    </View>
  );
}

function Redondo({ Icono, nombre, ocupado = false, activo = false, alTocar }: { Icono: LucideIcon; nombre: string; ocupado?: boolean; activo?: boolean; alTocar: () => void }) {
  const { color } = useTema();
  return (
    <Pressable role="button" aria-label={nombre} aria-busy={ocupado} disabled={ocupado} onPress={alTocar} className="bg-background h-[52px] w-[52px] items-center justify-center rounded-full active:scale-95" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.22)" }}>
      {ocupado ? <ActivityIndicator color={color.foreground} /> : <Icono size={24} color={activo ? color.agua : color.foreground} strokeWidth={2.7} />}
    </Pressable>
  );
}
