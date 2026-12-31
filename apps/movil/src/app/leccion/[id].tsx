import { indiceAbierto, leccionAbierta, pasosDeLeccion, siguienteLeccion } from "@yema/logica";
import type { Leccion, Pregunta } from "@yema/tipos";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Hortelano } from "@/arte/Hortelano";
import { Ilustracion } from "@/arte/Ilustracion";
import { Vacio } from "@/componentes/Estados";
import { Check, Eye, Leaf, X } from "@/componentes/iconos";
import { Button } from "@/componentes/ui/button";
import { cn } from "@/componentes/ui/cn";
import { Text } from "@/componentes/ui/text";
import { Volver } from "@/componentes/Volver";
import { usePlan } from "@/servicios/plan";
import { useSesion } from "@/servicios/sesion";
import { useIndice, useLeccion, useProgreso, useTerminarLeccion } from "@/servicios/yema";
import { useTema } from "@/tema";

const vibrar = (bien: boolean) => {
  if (Platform.OS !== "web") void Haptics.notificationAsync(bien ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
};

export default function PantallaLeccion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, isFetching, refetch } = useLeccion(id);
  const { data: indice } = useIndice();
  const { data: plan, isPending } = usePlan();
  const { sesion } = useSesion();
  const { top } = useSafeAreaInsets();
  const esperando = sesion.estado === "cuenta" && isPending;
  const cerrada = indice && !esperando && !leccionAbierta(indice, id, plan?.yemaCompleto ?? false);

  if (data && indice && !esperando && !cerrada) return <Recorrido key={data.id} leccion={data} />;
  return (
    <View className="bg-background flex-1" style={{ paddingTop: top + 6 }}>
      <View className="px-5"><Volver atras={null} cerrar={() => router.back()} /></View>
      {cerrada ? <Vacio animo="descanso" titulo="Esta lección viene con el plan Full" bajada="Las que ya tienes abiertas te esperan en Yema." boton={{ texto: "Volver", alTocar: () => router.back() }} />
        : error && !isFetching ? <Vacio animo="alerta" titulo="No pudimos abrir la lección" bajada={error.message} boton={{ texto: "Volver a intentar", alTocar: () => void refetch() }} />
        : <Vacio animo="ganas" titulo="Abriendo la lección…" bajada="Ya casi." />}
    </View>
  );
}

/**
 * De a un paso: cada idea, las preguntas que la prueban, algo para mirar en el
 * árbol y el resultado. Equivocarse no castiga: se vuelve a leer y se prueba
 * otra. Solo suman las que salen al primer intento.
 */
function Recorrido({ leccion }: { leccion: Leccion }) {
  const pasos = pasosDeLeccion(leccion);
  const [i, setI] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<number, { falladas: number[]; resuelta: boolean }>>({});
  const [ganadas, setGanadas] = useState(0);
  const rollo = useRef<ComponentRef<typeof ScrollView>>(null);
  const terminar = useTerminarLeccion();
  const { data: entero } = useIndice();
  const { data: plan } = usePlan();
  const { data: progreso = {} } = useProgreso();
  const { color } = useTema();
  const { top, bottom } = useSafeAreaInsets();

  const paso = pasos[i];
  const de = (p: Pregunta) => respuestas[p.n] ?? { falladas: [], resuelta: false };
  const aciertos = leccion.preguntas.filter((p) => de(p).resuelta && de(p).falladas.length === 0).length;
  const bloqueado = paso.tipo === "pregunta" && !de(paso.pregunta).resuelta;
  const sigue = entero ? siguienteLeccion(indiceAbierto(entero, plan?.yemaCompleto ?? false), progreso, leccion.id) : null;

  const ir = (n: number) => { setI(n); rollo.current?.scrollTo({ y: 0, animated: false }); };
  const elegir = (p: Pregunta, opcion: number) => {
    const e = de(p);
    if (e.resuelta || e.falladas.includes(opcion)) return;
    const bien = opcion === p.correcta;
    vibrar(bien);
    setRespuestas((r) => ({ ...r, [p.n]: bien ? { ...e, resuelta: true } : { ...e, falladas: [...e.falladas, opcion] } }));
  };
  const avanzar = () => {
    if (paso.tipo !== "mision") return ir(Math.min(i + 1, pasos.length - 1));
    terminar.mutate({ id: leccion.id, aciertos }, { onSuccess: (r) => { vibrar(true); setGanadas(r.ganadas); ir(pasos.length - 1); } });
  };

  return (
    <View className="bg-background flex-1" style={{ paddingTop: top + 6 }}>
      <View className="flex-row items-center gap-3 px-5">
        <Volver atras={i > 0 && paso.tipo !== "resultado" ? () => ir(i - 1) : null} cerrar={() => router.back()} />
        <View className="bg-stage h-4 flex-1 overflow-hidden rounded-full" role="progressbar" aria-valuemin={0} aria-valuemax={pasos.length - 1} aria-valuenow={i} aria-label="Avance de la lección">
          <View className="bg-primary h-full rounded-full" style={{ width: `${(i / (pasos.length - 1)) * 100}%` }} />
        </View>
        {i > 0 && paso.tipo !== "resultado" ? (
          <Pressable role="button" aria-label="Salir de la lección" onPress={() => router.back()} className="active:bg-stage -mr-3 h-14 w-14 items-center justify-center rounded-full"><X size={26} color={color.foreground} strokeWidth={2.6} /></Pressable>
        ) : null}
      </View>

      <ScrollView ref={rollo} contentContainerClassName="grow gap-5 px-5 pt-4 pb-8">
        {paso.tipo === "inicio" ? (
          <>
            <Ilustracion escena={leccion.ilustracion} className="rounded-[32px]" />
            <Text variant="titulo">{leccion.titulo}</Text>
            <Text className="text-[19px] leading-7">{leccion.tarjetas.length === 1 ? "1 idea" : `${leccion.tarjetas.length} ideas`} y {leccion.preguntas.length} preguntas. Unos 3 minutos.</Text>
            <Text>Si te equivocas no pasa nada: vuelves a leer y pruebas otra.</Text>
          </>
        ) : null}

        {paso.tipo === "tarjeta" ? (
          <>
            <Ilustracion escena={paso.tarjeta.ilustracion} className="rounded-[32px]" />
            {paso.tarjeta.parrafos.map((t, k) => (k === 0 ? <Text key={k} variant="tarjeta">{t}</Text> : <Text key={k} className="text-[20px] leading-[29px]">{t}</Text>))}
          </>
        ) : null}

        {paso.tipo === "pregunta" ? <PasoPregunta pregunta={paso.pregunta} estado={de(paso.pregunta)} alElegir={(o) => elegir(paso.pregunta, o)} alRepasar={() => ir(pasos.findIndex((x) => x.tipo === "tarjeta" && x.tarjeta.n === paso.pregunta.tarjeta))} /> : null}

        {paso.tipo === "mision" ? (
          <>
            <View className="bg-secondary h-20 w-20 items-center justify-center rounded-full"><Eye size={38} color={color["secondary-foreground"]} strokeWidth={2.3} /></View>
            <Text variant="titulo">Ahora míralo en tu árbol</Text>
            <Text className="bg-stage rounded-[28px] p-5 text-[20px] leading-[29px]">{leccion.mision}</Text>
            {terminar.error ? <Text className="text-destructive" role="alert">{terminar.error.message}</Text> : null}
          </>
        ) : null}

        {paso.tipo === "resultado" ? (
          <View className="grow items-center justify-center gap-3">
            <Hortelano animo="feliz" ancho={190} salto={1} />
            <Text variant="titulo" className="mt-2 text-center">{aciertos === leccion.preguntas.length ? "¡Todas a la primera!" : "¡Lección lista!"}</Text>
            <Text className="text-center text-[19px] leading-7">{aciertos} de {leccion.preguntas.length} al primer intento.</Text>
            <View className="bg-secondary mt-2 flex-row items-center gap-3 rounded-full px-6 py-4">
              <Leaf size={26} color={color["secondary-foreground"]} strokeWidth={2.6} />
              <Text variant="seccion" className="text-secondary-foreground">{ganadas > 0 ? `Ganaste ${ganadas} semillas` : "Ya tenías estas semillas"}</Text>
            </View>
            <Text variant="apoyo" className="mt-4 text-center">Fuente: {leccion.fuente}</Text>
          </View>
        ) : null}
      </ScrollView>

      <View className="border-border bg-background gap-3 border-t px-5 pt-3" style={{ paddingBottom: bottom + 12 }}>
        {paso.tipo === "resultado" ? (
          <>
            {sigue ? <Button onPress={() => router.replace(`/leccion/${sigue.leccion.id}`)}><Text numberOfLines={1}>Seguir con otra</Text></Button> : null}
            <Button variant={sigue ? "secondary" : "default"} onPress={() => router.back()}><Text>Volver a Yema</Text></Button>
          </>
        ) : (
          <Button disabled={bloqueado || terminar.isPending} onPress={avanzar}>
            <Text>{terminar.isPending ? "Guardando…" : paso.tipo === "inicio" ? "Empezar" : paso.tipo === "mision" ? "Terminar" : bloqueado ? "Elige una respuesta" : "Seguir"}</Text>
          </Button>
        )}
      </View>
    </View>
  );
}

function PasoPregunta({ pregunta, estado, alElegir, alRepasar }: { pregunta: Pregunta; estado: { falladas: number[]; resuelta: boolean }; alElegir: (o: number) => void; alRepasar: () => void }) {
  const { color } = useTema();
  return (
    <>
      <Text variant="tarjeta">{pregunta.pregunta}</Text>
      <View className="gap-3">
        {pregunta.opciones.map((texto, k) => {
          const correcta = estado.resuelta && k === pregunta.correcta;
          const fallada = estado.falladas.includes(k);
          const apagada = fallada || (estado.resuelta && !correcta);
          return (
            <Pressable key={k} role="button" disabled={apagada || correcta} aria-label={fallada ? `${texto}. No es esta` : correcta ? `${texto}. Correcta` : texto} onPress={() => alElegir(k)} className={cn("min-h-16 flex-row items-center gap-3 rounded-3xl border-[3px] px-5 py-4 active:scale-[0.98]", correcta ? "border-primary bg-secondary" : fallada ? "border-destructive bg-background" : "border-border bg-background", apagada && "opacity-55")}>
              <Text className={cn("font-titulo flex-1 text-[19px] leading-6", correcta && "text-secondary-foreground")}>{texto}</Text>
              {correcta ? <Check size={26} color={color.primary} strokeWidth={3.4} /> : fallada ? <X size={26} color={color.destructive} strokeWidth={3} /> : null}
            </Pressable>
          );
        })}
      </View>
      {estado.resuelta ? (
        <View className="bg-secondary gap-1 rounded-[28px] p-5" role="status" aria-live="polite">
          <Text variant="seccion" className="text-secondary-foreground">{estado.falladas.length ? "¡Ahora sí!" : "¡Bien!"}</Text>
          <Text className="text-secondary-foreground">{pregunta.porQue}</Text>
        </View>
      ) : estado.falladas.length ? (
        <View className="bg-stage gap-3 rounded-[28px] p-5" role="status" aria-live="polite">
          <Text variant="fila">Esa no. Prueba otra.</Text>
          <Button variant="outline" size="sm" onPress={alRepasar}><Text>Volver a leer la idea</Text></Button>
        </View>
      ) : null}
    </>
  );
}
