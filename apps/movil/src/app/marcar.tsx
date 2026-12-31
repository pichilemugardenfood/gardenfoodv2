import { randomUUID } from "expo-crypto";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAcciones } from "@/componentes/acciones";
import { AvisoUbicacion } from "@/componentes/AvisoUbicacion";
import { LocateFixed, Minus, Plus } from "@/componentes/iconos";
import { Mapa } from "@/componentes/Mapa";
import { Button } from "@/componentes/ui/button";
import { Text } from "@/componentes/ui/text";
import { Volver } from "@/componentes/Volver";
import { AREA_MAXIMA_M2, areaM2, dePantalla, encuadrar, moverCamara, seCruza, textoArea, type Camara, type Punto } from "@mapa";
import { enElMapa, sinLugar, useCambiarHuerto, useCentroDeComuna, useMiHuerto } from "@/servicios/huerto";
import { useSemana } from "@/servicios/semana";
import { MARGEN_UTIL_M, useUbicacion } from "@/servicios/ubicacion";
import { useTema } from "@/tema";

/** Chile entero, si todavía no se sabe nada mejor. */
const CHILE: Camara = { centro: { lat: -35.6751, lng: -71.543 }, zoom: 6 };
/** Con más ancho que esto en el marco aún no se distingue una casa. */
const ANCHO_MAXIMO_M = 700;

/** Hacer el mapa en dos pasos: dejar el huerto dentro del marco y acomodar las esquinas. */
export default function Marcar() {
  const { huerto: id } = useLocalSearchParams<{ huerto?: string }>();
  const { data } = useMiHuerto();
  const { data: semana } = useSemana();
  const centro = useCentroDeComuna(semana?.comuna);
  const { decir } = useAcciones();
  const { marcar } = useCambiarHuerto(decir);
  const { color } = useTema();
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const [nuevoId] = useState(() => randomUUID());
  const [movida, setCamara] = useState<Camara | null>(null);
  const [esquinas, setEsquinas] = useState<Punto[] | null>(null);
  const { aqui, primera, buscando, problema, buscar } = useUbicacion();
  const [arriba, setArriba] = useState(top + 110);
  const [pie, setPie] = useState(200);

  const medida = { ancho: width, alto: Math.max(200, height - arriba - pie) };
  const marco = { ancho: width - 56, alto: Math.max(120, Math.min(medida.alto - 2 * 76, width - 56)) };
  const previo = data?.huertos.find((h) => h.id === id)?.anillo;
  const camara = movida ?? (previo ? encuadrar(previo, medida, 60) : primera ? { centro: primera, zoom: 19 } : centro.data ? { centro: centro.data, zoom: 15 } : CHILE);
  const [x0, y0] = [(medida.ancho - marco.ancho) / 2, (medida.alto - marco.alto) / 2];
  const delMarco = ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(([x, y]) => dePantalla({ x: x0 + x * marco.ancho, y: y0 + y * marco.alto }, camara, medida));
  const anchoM = 111_320 * Math.cos((camara.centro.lat * Math.PI) / 180) * Math.abs(delMarco[1].lng - delMarco[0].lng);
  const lejos = anchoM > ANCHO_MAXIMO_M;
  const borde = esquinas?.map((p): [number, number] => [p.lng, p.lat]);
  const area = borde ? areaM2(borde) : 0;
  const cruzado = borde ? seCruza(borde) : false;

  const irAMi = async () => {
    const yo = aqui ?? (await buscar());
    if (yo) setCamara({ centro: yo, zoom: esquinas ? camara.zoom : 19 });
  };

  const guardar = () => {
    if (!esquinas) return;
    marcar.mutate({ esquinas, id: id ?? nuevoId, nuevo: !id }, {
      onSuccess: ({ aviso }) => {
        // Los que ya estaban en él y los sueltos, que se ponen en el primer mapa que haya.
        const tiene = data && enElMapa(data, id ?? nuevoId).length + sinLugar(data, id ?? nuevoId).length > 0;
        router.replace(`/mapa?huerto=${id ?? nuevoId}${tiene ? "&mover=1" : ""}`);
        decir(aviso ?? "¡Ya tienes tu mapa!");
      },
    });
  };

  return (
    <View className="bg-background flex-1">
      <View onLayout={(e) => setArriba(e.nativeEvent.layout.height)} className="px-5 pb-4" style={{ paddingTop: top + 6 }}>
        <Volver atras={esquinas ? () => setEsquinas(null) : null} cerrar={() => router.back()} />
        <Text variant="titulo">{esquinas ? "Acomoda las esquinas" : "Busca tu huerto"}</Text>
        <Text>{esquinas ? "Arrastra cada punto hasta el borde de tu huerto." : "Mueve la foto con el dedo hasta que quede dentro del marco."}</Text>
      </View>

      <Mapa medida={medida} camara={camara} alMirar={setCamara} foto anillo={null} esquinas={esquinas ?? undefined} alMoverEsquina={(i, p) => setEsquinas((e) => e && e.map((x, j) => (j === i ? p : x)))} aqui={aqui}>
        {esquinas ? null : (
          <View pointerEvents="none" style={{ position: "absolute", left: x0, top: y0, width: marco.ancho, height: marco.alto, borderWidth: 4, borderColor: "#ffffff", borderRadius: 24, borderStyle: "dashed", boxShadow: "0 0 0 999px rgba(0,0,0,0.38)" }} />
        )}
        {/* Abajo y al centro: a los lados taparían una esquina. */}
        <View pointerEvents="box-none" className="absolute right-0 bottom-3.5 left-0 flex-row justify-center gap-3">
          <Button variant="outline" size="icon" aria-label="Alejar" onPress={() => setCamara(moverCamara(camara, medida, 0, 0, 1 / 1.8))}><Minus size={24} color={color.foreground} strokeWidth={3} /></Button>
          <Button variant="outline" size="icon" aria-label="Acercar" onPress={() => setCamara(moverCamara(camara, medida, 0, 0, 1.8))}><Plus size={24} color={color.foreground} strokeWidth={3} /></Button>
          <Button variant="outline" size="icon" aria-label="Ver dónde estoy" aria-busy={buscando} disabled={buscando} onPress={() => void irAMi()}>{buscando ? <ActivityIndicator color={color.foreground} /> : <LocateFixed size={24} color={aqui ? color.agua : color.foreground} strokeWidth={2.8} />}</Button>
        </View>
      </Mapa>

      <View onLayout={(e) => setPie(e.nativeEvent.layout.height)} className="gap-3 px-5 pt-4" style={{ paddingBottom: bottom + 14 }}>
        {problema ? <AvisoUbicacion problema={problema} alReintentar={() => void irAMi()} /> : null}
        {esquinas ? (
          <>
            <Text className={cruzado || marcar.error ? "text-destructive text-center" : "text-center"} role={marcar.error ? "alert" : undefined}>
              {marcar.error ? marcar.error.message : cruzado ? "Las esquinas quedaron cruzadas. Acomódalas en orden." : `Tu huerto mide ${textoArea(area)}.`}
            </Text>
            <Button disabled={marcar.isPending || cruzado || area > AREA_MAXIMA_M2} onPress={guardar}><Text>{marcar.isPending ? "Guardando…" : "Guardar mi mapa"}</Text></Button>
          </>
        ) : (
          <>
            {lejos ? <Text className="text-center">Acércate más, hasta ver los árboles.</Text> : aqui && !problema ? <Text className="text-center">{aqui.margen > MARGEN_UTIL_M ? "Tu teléfono no sabe bien dónde estás. Prende la «ubicación precisa»." : "El punto azul eres tú."}</Text> : null}
            {problema ? null : <Button variant="secondary" disabled={buscando} onPress={() => void irAMi()}><LocateFixed size={23} color={color["secondary-foreground"]} strokeWidth={2.6} /><Text>{buscando ? "Buscándote…" : "Estoy en mi huerto"}</Text></Button>}
            <Button disabled={lejos} onPress={() => { setCamara(camara); setEsquinas(delMarco); }}><Text>Este es mi huerto</Text></Button>
          </>
        )}
      </View>
    </View>
  );
}
