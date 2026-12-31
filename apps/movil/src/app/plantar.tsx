import type { EspecieParaPlantar } from "@contrato";
import { randomUUID } from "expo-crypto";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Arbolito } from "@/arte/Arbolito";
import { Hortelano } from "@/arte/Hortelano";
import { useAcciones } from "@/componentes/acciones";
import { Vacio } from "@/componentes/Estados";
import { Minus, Plus, TriangleAlert } from "@/componentes/iconos";
import { Button } from "@/componentes/ui/button";
import { cn } from "@/componentes/ui/cn";
import { Text } from "@/componentes/ui/text";
import { Volver } from "@/componentes/Volver";
import { frutaDe } from "@/datos/especies";
import { plural } from "@/logica/textos";
import { useOpcionesParaPlantar, usePlantar, useSemana } from "@/servicios/semana";
import { useTema } from "@/tema";

const TAMANOS = [
  { n: 1, nombre: "Recién plantado", anos: "menos de 1 año" },
  { n: 2, nombre: "Chico", anos: "2 a 3 años" },
  { n: 3, nombre: "Mediano", anos: "4 a 5 años" },
  { n: 4, nombre: "Grande", anos: "6 años o más" },
] as const;
const MAXIMO = 99;

/** Plantar en dos pasos: qué árbol, y cuántos y de qué tamaño. */
export default function Plantar() {
  const [pedido, setHuerto] = useState<string | null | undefined>(undefined);
  const { data: semana } = useSemana();
  const [especie, setEspecie] = useState<string | null>(null);
  // Con un solo huerto no hay nada que preguntar: ese viene elegido.
  const conocidos = [...new Set(semana?.arboles.map((g) => g.huertoId).filter((h) => h !== null))];
  const huerto = pedido === undefined ? (conocidos.length === 1 ? conocidos[0] : null) : pedido;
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
  // El mismo id en cada intento: si la señal se corta a medias, no planta dos veces.
  const [id] = useState(randomUUID);
  const fruta = frutaDe(especie.especie);
  const nombre = especie.especieNombre.toLocaleLowerCase("es-CL");
  const cosa = cantidad === 1 ? nombre : `${cantidad} ${plural(nombre)}`;
  const gastaCupo = cupo.limite !== null && !especie.tuya;
  const quedan = gastaCupo ? cupo.limite! - cupo.elegidas - 1 : 0;

  const listo = () =>
    plantar.mutate(
      { id, especie: especie.especie, cantidad, huertoId: huerto, edadN },
      {
        onSuccess: () => {
          router.back();
          decir(cantidad === 1 ? `¡Plantaste tu ${nombre}!` : `¡Plantaste ${cosa}!`, () => arrancar.mutate(id));
        },
      },
    );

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

        <View className="gap-3">
          <View>
            <Text variant="seccion">¿De qué tamaño?</Text>
            <Text variant="apoyo">Un árbol chico toma menos agua. Si no sabes, sáltalo.</Text>
          </View>
          <View className="flex-row flex-wrap gap-3">
            {TAMANOS.map((t) => {
              const activo = edadN === t.n;
              return (
                <Pressable key={t.n} role="radio" aria-checked={activo} aria-label={`${t.nombre}, ${t.anos}`} onPress={() => setEdadN(activo ? null : t.n)} className={cn("grow items-center rounded-3xl border-[3px] px-2 pt-2 pb-3 active:scale-[0.97]", activo ? "border-primary bg-secondary" : "border-transparent bg-stage")} style={{ flexBasis: "45%" }}>
                  <Arbolito edad={t.n} />
                  <Text className="font-titulo text-center">{t.nombre}</Text>
                  <Text variant="apoyo">{t.anos}</Text>
                </Pressable>
              );
            })}
          </View>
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
