import type { EspecieParaPlantar } from "@contrato";
import { randomUUID } from "expo-crypto";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Hortelano } from "@/arte/Hortelano";
import { useAcciones } from "@/componentes/acciones";
import { ElegirFecha } from "@/componentes/ElegirFecha";
import { Vacio } from "@/componentes/Estados";
import { Minus, Plus, TriangleAlert } from "@/componentes/iconos";
import { Button } from "@/componentes/ui/button";
import { cn } from "@/componentes/ui/cn";
import { Text } from "@/componentes/ui/text";
import { Tamanos } from "@/componentes/Tamanos";
import { Volver } from "@/componentes/Volver";
import { frutaDe } from "@/datos/especies";
import { fechaLarga, hoyEnChile } from "@/logica/fechas";
import { repartir } from "@mapa";
import { plural } from "@/logica/textos";
import { enElMapa, MAXIMO_EN_MAPA, useMiHuerto } from "@/servicios/huerto";
import { PAGOS_EN_APP } from "@/servicios/pagos";
import { useOpcionesParaPlantar, usePlantar } from "@/servicios/semana";
import { useTema } from "@/tema";

const MAXIMO = 99;

/** Plantar en dos pasos: qué árbol, y cuántos, de qué tamaño y desde cuándo. */
export default function Plantar() {
  const [pedido, setHuerto] = useState<string | null | undefined>(undefined);
  const { huerto: pedidoEnMapa, especie: yaElegida } = useLocalSearchParams<{ huerto?: string; especie?: string }>();
  const { data: mio } = useMiHuerto();
  const [especie, setEspecie] = useState<string | null>(yaElegida ?? null);
  // Se planta en el huerto que se estaba mirando.
  const huerto = pedido === undefined ? (pedidoEnMapa ?? mio?.huertos[0]?.id ?? null) : pedido;
  const { data, error, refetch, isFetching } = useOpcionesParaPlantar(huerto);
  const { top } = useSafeAreaInsets();
  const elegida = data?.especies.find((e) => e.especie === especie && e.seDa !== "no" && !e.cerrada) ?? null;

  return (
    <View className="bg-background flex-1" style={{ paddingTop: top + 6 }}>
      <View className="px-5">
        <Volver atras={elegida ? () => setEspecie(null) : null} cerrar={() => router.back()} />
      </View>
      {!data ? (
        error && !isFetching ? (
          <Vacio animo="alerta" titulo="No pudimos abrir el vivero" bajada={error.message} boton={{ texto: "Volver a intentar", alTocar: () => void refetch() }} />
        ) : (
          <View className="flex-1 items-center justify-center gap-3 pb-24" role="status">
            <Hortelano animo="ganas" ancho={160} />
            <Text variant="seccion">Buscando qué se da en tu tierra…</Text>
          </View>
        )
      ) : elegida ? (
        <Cuantos especie={elegida} cupo={data.cupo} huerto={huerto} />
      ) : (
        <Vivero comuna={data.comuna} especies={data.especies} huertos={data.huertos} huerto={huerto} alCambiarHuerto={setHuerto} alElegir={setEspecie} />
      )}
    </View>
  );
}

function Vivero({ comuna, especies, huertos, huerto, alCambiarHuerto, alElegir }: { comuna: string | null; especies: EspecieParaPlantar[]; huertos: { id: string; nombre: string }[]; huerto: string | null; alCambiarHuerto: (h: string | null) => void; alElegir: (e: string) => void }) {
  const { bottom } = useSafeAreaInsets();
  const puede = especies.filter((e) => e.seDa !== "no" && !e.cerrada);
  const deOtroPlan = especies.filter((e) => e.seDa !== "no" && e.cerrada);
  const noSeDa = especies.filter((e) => e.seDa === "no");
  return (
    <ScrollView contentContainerClassName="gap-7 px-5 pt-2" contentContainerStyle={{ paddingBottom: bottom + 32 }}>
      <View>
        <Text variant="titulo">¿Qué árbol tienes?</Text>
        <Text>{comuna ? `Estos se dan en ${comuna}.` : "Elige uno."}</Text>
      </View>
      {huertos.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="gap-2.5 px-5">
          {[{ id: null, nombre: "Sin huerto" }, ...huertos].map((h) => (
            <Pressable key={h.id ?? "sin"} role="radio" aria-checked={huerto === h.id} onPress={() => alCambiarHuerto(h.id)} className={cn("min-h-12 justify-center rounded-full px-5 active:scale-95", huerto === h.id ? "bg-foreground" : "bg-stage")}>
              <Text className={cn("font-titulo", huerto === h.id && "text-background")}>{h.nombre}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
      {puede.length ? <Rejilla especies={puede} alElegir={alElegir} /> : <Text>Ya elegiste todos los tipos de árbol de tu plan.</Text>}
      {deOtroPlan.length ? (
        <View className="gap-3">
          <Text variant="seccion">No están en tu plan</Text>
          <Rejilla especies={deOtroPlan} />
          {PAGOS_EN_APP ? <Button variant="secondary" onPress={() => router.replace("/planes")}><Text>Ver los planes</Text></Button> : null}
        </View>
      ) : null}
      {noSeDa.length ? (
        <View className="gap-3">
          <View>
            <Text variant="seccion">{comuna ? `No se dan en ${comuna}` : "No se dan ahí"}</Text>
            <Text variant="apoyo">El frío o el calor de la zona no les sirve.</Text>
          </View>
          <Rejilla especies={noSeDa} />
        </View>
      ) : null}
    </ScrollView>
  );
}

function Rejilla({ especies, alElegir }: { especies: EspecieParaPlantar[]; alElegir?: (e: string) => void }) {
  const { oscuro, color } = useTema();
  const { width } = useWindowDimensions();
  const columnas = Math.max(3, Math.floor((width - 28) / 130));
  const ancho = Math.floor((width - 40 - 10 * (columnas - 1)) / columnas);
  return (
    <View className="flex-row flex-wrap" style={{ gap: 10 }}>
      {especies.map((e) => {
        const fruta = frutaDe(e.especie);
        const nota = e.tuya ? "Ya tienes" : e.seDa === "riesgo" ? "Pide cuidado" : null;
        return (
          <Pressable key={e.especie} role={alElegir ? "button" : undefined} disabled={!alElegir} aria-label={[e.especieNombre, nota].filter(Boolean).join(". ")} onPress={() => alElegir?.(e.especie)} className={cn("items-center rounded-3xl px-1.5 pt-2.5 pb-3 active:scale-95", !alElegir && "opacity-45")} style={{ width: ancho, backgroundColor: fruta ? (oscuro ? fruta.oscuro : fruta.claro) : color.stage }}>
            {fruta ? <Image source={fruta.foto} style={{ width: ancho * 0.72, height: ancho * 0.66 }} contentFit="contain" alt="" /> : null}
            <Text className="font-titulo text-center text-[15px] leading-[19px]">{e.especieNombre}</Text>
            {nota ? <Text className="text-center text-[13px] leading-[18px]">{nota}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

function Cuantos({ especie, cupo, huerto }: { especie: EspecieParaPlantar; cupo: { limite: number | null; elegidas: number }; huerto: string | null }) {
  const { oscuro, color } = useTema();
  const { bottom } = useSafeAreaInsets();
  const { decir } = useAcciones();
  const { plantar, arrancar } = usePlantar();
  const [cantidad, setCantidad] = useState(1);
  const [edadN, setEdadN] = useState<number | null>(null);
  const [cuando, setCuando] = useState<"hoy" | "antes" | null>(null);
  const [antes, setAntes] = useState<string | null>(null);
  const { data: mio } = useMiHuerto();
  // El mismo id en cada intento: si la señal se corta a medias, no planta dos veces.
  const [ids] = useState(() => Array.from({ length: MAXIMO }, () => randomUUID()));
  const fruta = frutaDe(especie.especie);
  const nombre = especie.especieNombre.toLocaleLowerCase("es-CL");
  const cosa = cantidad === 1 ? nombre : `${cantidad} ${plural(nombre)}`;
  const gastaCupo = cupo.limite !== null && !especie.tuya;
  const quedan = gastaCupo ? cupo.limite! - cupo.elegidas - 1 : 0;

  const hoy = hoyEnChile();
  const plantado = cuando === "hoy" ? hoy : cuando === "antes" ? antes : null;
  const mapa = mio?.huertos.find((h) => h.id === huerto);
  const puestos = mio && huerto ? enElMapa(mio, huerto) : [];
  const enMapa = mapa?.anillo && puestos.length + cantidad <= MAXIMO_EN_MAPA ? mapa.anillo : null;

  const listo = () => {
    const nuevos = ids.slice(0, cantidad);
    plantar.mutate(
      { ids: nuevos, especie: especie.especie, huertoId: huerto, edadN, plantado, lugares: enMapa ? repartir(cantidad, enMapa, puestos.map((a) => a.pos!)) : null },
      {
        onSuccess: () => {
          // Con mapa, lo que sigue es llevar el árbol a su lugar.
          if (enMapa) router.replace(`/mapa?huerto=${huerto}&mover=1&nuevo=${nuevos[0]}`);
          else router.back();
          decir(cantidad === 1 ? `¡Plantaste tu ${nombre}!` : `¡Plantaste ${cosa}!`, () => arrancar.mutate(nuevos));
        },
      },
    );
  };

  return (
    <>
      <ScrollView contentContainerClassName="gap-7 px-5 pb-6">
        <View className="items-center gap-2 rounded-[32px] p-5" style={{ backgroundColor: fruta ? (oscuro ? fruta.oscuro : fruta.claro) : color.stage }}>
          {fruta ? <Image source={fruta.foto} style={{ width: 170, height: 150 }} contentFit="contain" alt="" /> : null}
          <Text variant="titulo" className="text-center">{especie.especieNombre}</Text>
        </View>

        {especie.seDa === "riesgo" ? (
          <View className="bg-calor-suave flex-row items-center gap-4 rounded-3xl p-4">
            <TriangleAlert size={30} color={color.calor} strokeWidth={2.3} />
            <View className="flex-1">
              <Text variant="fila" className="text-calor">Aquí pide más cuidado</Text>
              {especie.razon ? <Text className="text-calor">{especie.razon}</Text> : null}
            </View>
          </View>
        ) : null}

        <View className="items-center gap-3">
          <Text variant="seccion">¿Cuántos tienes?</Text>
          <View className="flex-row items-center gap-6" role="spinbutton" aria-valuenow={cantidad} aria-valuemin={1} aria-valuemax={MAXIMO} aria-label="Cuántos árboles">
            <Boton nombre="Uno menos" apagado={cantidad === 1} alTocar={() => setCantidad(cantidad - 1)}><Minus size={28} color={color.foreground} strokeWidth={3} /></Boton>
            <Text className="font-fuerte min-w-[72px] text-center text-[52px] leading-[60px]">{cantidad}</Text>
            <Boton nombre="Uno más" apagado={cantidad === MAXIMO} alTocar={() => setCantidad(cantidad + 1)}><Plus size={28} color={color.foreground} strokeWidth={3} /></Boton>
          </View>
        </View>

        <Tamanos elegido={edadN} alElegir={setEdadN} />

        <View className="gap-3">
          <View>
            <Text variant="seccion">{cantidad === 1 ? "¿Cuándo lo plantaste?" : "¿Cuándo los plantaste?"}</Text>
            <Text variant="apoyo">Si no te acuerdas, sáltalo. Lo puedes poner después.</Text>
          </View>
          <View className="flex-row gap-2.5">
            {([["hoy", "Hoy"], ["antes", antes && cuando === "antes" ? fechaLarga(antes) : "Otro día"]] as const).map(([c, texto]) => (
              <Pressable key={c} role="radio" aria-checked={cuando === c} onPress={() => setCuando(cuando === c ? null : c)} className={cn("min-h-14 grow items-center justify-center rounded-full px-5 active:scale-95", cuando === c ? "bg-primary" : "bg-stage")}>
                <Text className={cn("font-titulo", cuando === c && "text-primary-foreground")}>{texto}</Text>
              </Pressable>
            ))}
          </View>
          {cuando === "antes" ? <View className="pt-2"><ElegirFecha valor={antes} alElegir={setAntes} /></View> : null}
        </View>
      </ScrollView>

      <View className="border-border bg-background gap-3 border-t px-5 pt-3" style={{ paddingBottom: bottom + 12 }}>
        {plantar.error ? <Text className="text-destructive text-center" role="alert">{plantar.error.message}</Text> : null}
        {gastaCupo ? (
          <Text variant="apoyo" className="text-foreground text-center">
            Tu plan trae {cupo.limite} {cupo.limite === 1 ? "tipo" : "tipos"} de árbol. Este será uno y no se puede cambiar después. {quedan > 0 ? `Te ${quedan === 1 ? "queda 1" : `quedan ${quedan}`} más.` : "Es el último."}
          </Text>
        ) : null}
        <Button disabled={plantar.isPending} onPress={listo}><Text>{plantar.isPending ? "Plantando…" : `Plantar ${cosa}`}</Text></Button>
      </View>
    </>
  );
}

function Boton({ nombre, apagado, alTocar, children }: { nombre: string; apagado: boolean; alTocar: () => void; children: React.ReactNode }) {
  return (
    <Pressable role="button" aria-label={nombre} disabled={apagado} onPress={alTocar} className={cn("bg-stage h-16 w-16 items-center justify-center rounded-full active:scale-90", apagado && "opacity-40")}>
      {children}
    </Pressable>
  );
}
