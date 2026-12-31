import { etiquetaModulo, hechasEn, indiceAbierto, leccionesCerradas, leccionesDeEspecies, semillasDe, siguienteLeccion } from "@yema/logica";
import type { LeccionResumen, Modulo, Progreso } from "@yema/tipos";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ilustracion } from "@/arte/Ilustracion";
import { useAcciones } from "@/componentes/acciones";
import { Cinta } from "@/componentes/Cinta";
import { Vacio } from "@/componentes/Estados";
import { Check, ChevronDown, ChevronRight, Leaf, Lock } from "@/componentes/iconos";
import { Button } from "@/componentes/ui/button";
import { cn } from "@/componentes/ui/cn";
import { Text } from "@/componentes/ui/text";
import { moduloDe } from "@/logica/yema";
import { usePlan } from "@/servicios/plan";
import { useSemana } from "@/servicios/semana";
import { useIndice, useProgreso } from "@/servicios/yema";
import { useTirar } from "@/servicios/tirar";
import { useTema } from "@/tema";

const abrir = (id: string) => router.push(`/leccion/${id}`);

export default function PantallaYema() {
  const { data: entero, error, isFetching, refetch } = useIndice();
  const { data: progreso = {}, refetch: refetchProgreso } = useProgreso();
  const { data: plan } = usePlan();
  const { data: semana } = useSemana();
  const { mensaje, cerrarMensaje } = useAcciones();
  const { tirando, tirar } = useTirar(() => Promise.all([refetch(), refetchProgreso()]));
  const { color } = useTema();
  const { top, bottom } = useSafeAreaInsets();
  const [nivelElegido, setNivel] = useState<string | null>(null);
  const [desplegado, setDesplegado] = useState<string | null | undefined>(undefined);

  if (!entero) {
    if (error && !isFetching) return <View className="bg-background flex-1"><Vacio animo="alerta" titulo="No pudimos abrir Yema" bajada={error.message} boton={{ texto: "Volver a intentar", alTocar: () => void refetch() }} /></View>;
    return <View className="bg-background flex-1"><Vacio animo="ganas" titulo="Buscando tus lecciones…" bajada="Ya casi." /></View>;
  }

  const completo = plan?.yemaCompleto ?? false;
  const indice = indiceAbierto(entero, completo);
  const cerradas = leccionesCerradas(entero, completo);
  const toca = siguienteLeccion(indice, progreso);
  const nivel = indice.find((n) => n.id === nivelElegido) ?? toca?.nivel ?? indice[0];
  const abierto = desplegado === undefined ? moduloDe(indice, toca?.leccion.id)?.id : desplegado;
  const semillas = semillasDe(progreso);
  const hechas = Object.keys(progreso).length;
  const mias = leccionesDeEspecies(indice, semana?.arboles.map((g) => g.especie) ?? [], progreso).filter((u) => !progreso[u.leccion.id]).slice(0, 6);

  return (
    <View className="bg-background flex-1">
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingTop: top + 14, paddingBottom: bottom + 96, paddingHorizontal: 20, gap: 28 }} refreshControl={<RefreshControl refreshing={tirando} onRefresh={tirar} tintColor={color.primary} colors={[color.primary]} progressViewOffset={top} />}>
        <View className="flex-row items-start gap-3">
          <View className="flex-1">
            <Text variant="titulo">Yema</Text>
            <Text>Aprende a cuidar tus árboles, de a 3 minutos.</Text>
          </View>
          {hechas > 0 ? (
            <View accessible aria-label={`Tienes ${semillas} semillas`} className="bg-secondary min-h-12 flex-row items-center gap-2 rounded-full px-4">
              <Leaf size={20} color={color["secondary-foreground"]} strokeWidth={2.6} />
              <Text className="font-fuerte text-secondary-foreground text-[19px]">{semillas}</Text>
            </View>
          ) : null}
        </View>

        {toca ? (
          <Pressable role="button" aria-label={`Empezar la lección ${toca.leccion.titulo}`} onPress={() => abrir(toca.leccion.id)} className="bg-secondary overflow-hidden rounded-[32px] active:scale-[0.98]">
            <Ilustracion escena={toca.leccion.ilustracion} />
            <View className="gap-1 p-5">
              <Text className="text-secondary-foreground">{hechas ? "Te toca" : "Empieza por aquí"}</Text>
              <Text variant="tarjeta" className="text-secondary-foreground">{toca.leccion.titulo}</Text>
              <View className="bg-primary mt-3 min-h-14 items-center justify-center rounded-full"><Text className="font-titulo text-primary-foreground text-[19px]">Empezar</Text></View>
            </View>
          </Pressable>
        ) : (
          <View className="bg-secondary items-center rounded-[32px]"><Vacio animo="feliz" titulo="¡Las hiciste todas!" bajada="Puedes repetir la que quieras." /></View>
        )}

        {mias.length ? (
          <View className="gap-3">
            <Text variant="seccion">Sobre tus árboles</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="gap-3 px-5">
              {mias.map(({ leccion }) => (
                <Pressable key={leccion.id} role="button" onPress={() => abrir(leccion.id)} className="bg-stage w-[200px] overflow-hidden rounded-3xl active:scale-[0.97]">
                  <Ilustracion escena={leccion.ilustracion} />
                  <Text variant="fila" className="px-4 pb-4">{leccion.titulo}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View className="gap-4">
          <Text variant="seccion">Todas las lecciones</Text>
          {indice.length > 1 ? (
            <View className="flex-row flex-wrap gap-2.5" role="radiogroup">
              {indice.map((n) => (
                <Pressable key={n.id} role="radio" aria-checked={n.id === nivel?.id} onPress={() => { setNivel(n.id); setDesplegado(null); }} className={cn("min-h-12 justify-center rounded-full px-5 active:scale-95", n.id === nivel?.id ? "bg-foreground" : "bg-stage")}>
                  <Text className={cn("font-titulo", n.id === nivel?.id && "text-background")}>{n.nombre}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {nivel?.modulos.map((m) => <TarjetaModulo key={m.id} modulo={m} progreso={progreso} abierto={abierto === m.id} alTocar={() => setDesplegado(abierto === m.id ? null : m.id)} />)}
        </View>

        {cerradas.length ? (
          <View className="border-border gap-3 rounded-[32px] border-2 p-5">
            <View className="flex-row items-center gap-3">
              <Lock size={24} color={color["muted-foreground"]} strokeWidth={2.4} />
              <Text variant="seccion" className="flex-1">Hay {cerradas.reduce((n, c) => n + c.lecciones, 0)} lecciones más</Text>
            </View>
            <Text>{cerradas.map((c) => `${c.nivel}: ${c.lecciones}`).join(". ")}. Vienen con el plan Full.</Text>
            {plan ? <Button variant="outline" onPress={() => router.push("/planes")}><Text>Ver los planes</Text></Button> : null}
          </View>
        ) : null}
      </ScrollView>
      <Cinta mensaje={mensaje} alCerrar={cerrarMensaje} />
    </View>
  );
}

function TarjetaModulo({ modulo, progreso, abierto, alTocar }: { modulo: Modulo; progreso: Progreso; abierto: boolean; alTocar: () => void }) {
  const { color } = useTema();
  const hechas = hechasEn(modulo.lecciones, progreso);
  const Flecha = abierto ? ChevronDown : ChevronRight;
  return (
    <View className="bg-stage overflow-hidden rounded-3xl">
      <Pressable role="button" aria-expanded={abierto} onPress={alTocar} className="min-h-[76px] flex-row items-center gap-3 px-5 py-4 active:opacity-70">
        <View className="flex-1">
          <Text variant="apoyo">{etiquetaModulo(modulo)}</Text>
          <Text variant="fila">{modulo.titulo}</Text>
        </View>
        <Text className="font-titulo" aria-label={`${hechas} de ${modulo.lecciones.length} hechas`}>{hechas}/{modulo.lecciones.length}</Text>
        <Flecha size={24} color={color.foreground} strokeWidth={2.6} />
      </Pressable>
      {abierto ? modulo.lecciones.map((l) => <FilaLeccion key={l.id} leccion={l} hecha={Boolean(progreso[l.id])} />) : null}
    </View>
  );
}

function FilaLeccion({ leccion, hecha }: { leccion: LeccionResumen; hecha: boolean }) {
  const { color } = useTema();
  return (
    <Pressable role="button" onPress={() => abrir(leccion.id)} className="border-border min-h-16 flex-row items-center gap-4 border-t px-5 py-3 active:opacity-70">
      <View className={cn("h-9 w-9 items-center justify-center rounded-full", hecha ? "bg-primary" : "border-input border-2")}>{hecha ? <Check size={20} color={color["primary-foreground"]} strokeWidth={3.4} /> : null}</View>
      <Text className="flex-1" aria-label={hecha ? `${leccion.titulo}, hecha` : leccion.titulo}>{leccion.titulo}</Text>
    </Pressable>
  );
}
