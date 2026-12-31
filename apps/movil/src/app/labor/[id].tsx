import { router, useLocalSearchParams } from "expo-router";
import { Check, X } from "@/componentes/iconos";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAcciones } from "@/componentes/acciones";
import { Agua } from "@/componentes/Baldes";
import { FotoFruta } from "@/componentes/FotoFruta";
import { Button } from "@/componentes/ui/button";
import { Text } from "@/componentes/ui/text";
import { cuando, diaDe, diasParaElegir, hoyEnChile } from "@/logica/fechas";
import { etapaEnSimple } from "@/logica/etapas";
import { minuscula, tituloDe } from "@/logica/textos";
import { useSemana } from "@/servicios/semana";
import { useTema } from "@/tema";

const PARA_QUE = {
  riego: "El agua lleva la comida de la tierra a las hojas y la fruta. Riega temprano o al atardecer, lejos del tronco.",
  nutricion: "El abono es la comida de tu árbol. Ponlo sobre la tierra, bajo las ramas, sin tocar el tronco, y riega después.",
  sanidad: "Da una vuelta con calma. Mira las hojas por los dos lados, las ramas y la fruta.",
  personalizada: "",
} as const;

export default function DetalleDeLabor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useSemana();
  const { terminar, desmarcar, dejarPara } = useAcciones();
  const { color } = useTema();
  const { bottom } = useSafeAreaInsets();
  const labor = data?.labores.find((l) => l.id === id);
  if (!labor || !data) return null;

  const hoy = hoyEnChile();
  const hecha = labor.estado === "hecha";
  const cerrar = (hacer: () => void) => {
    router.back();
    hacer();
  };

  return (
    <View className="bg-background flex-1">
      <ScrollView contentContainerClassName="gap-6 px-5 pt-8 pb-6">
        <View className="items-center gap-3">
          <FotoFruta especie={labor.especie} tipo={labor.tipo} lado={148} />
          <Text variant="titulo" className="text-center">{tituloDe(labor)}</Text>
          {labor.huerto || labor.etapa ? <Text className="text-center">{[labor.huerto, etapaEnSimple(labor.etapa)].filter(Boolean).join(" · ")}</Text> : null}
        </View>

        {labor.riego ? (
          <View className="bg-agua-suave gap-3 rounded-[28px] p-5">
            <Agua riego={labor.riego} conLitros />
            {labor.estimado ? <Text variant="apoyo">Es para un árbol adulto. Si el tuyo es chico, dale menos.</Text> : null}
          </View>
        ) : null}

        {labor.guia.length > 0 ? (
          <View className="gap-4">
            <Text variant="seccion">{labor.tipo === "sanidad" ? "Qué buscar" : "Qué darle"}</Text>
            {labor.guia.map((p) => (
              <View key={p.nombre} className="bg-stage gap-1 rounded-[28px] p-5">
                {p.mira ? <Text variant="fila">{p.mira}</Text> : <Text variant="fila">{p.nombre}</Text>}
                {p.mira ? <Text>Se llama {minuscula(p.nombre)}.</Text> : null}
                {p.haz ? <Text>{p.mira ? `Si la ves: ${minuscula(p.haz)}.` : p.haz}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {PARA_QUE[labor.tipo] ? (
          <View className="gap-1">
            <Text variant="seccion">Cómo se hace</Text>
            <Text>{PARA_QUE[labor.tipo]}</Text>
            {labor.tipo !== "riego" ? <Text variant="apoyo" className="mt-2">Este mes toca: {labor.detalle}</Text> : null}
          </View>
        ) : null}

        {hecha ? null : (
          <View className="gap-3">
            <Text variant="seccion">¿La dejas para otro día?</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2.5 px-5" className="-mx-5">
              {diasParaElegir(hoy, data.agendaHasta).slice(1).map((d) => {
                const elegido = labor.fecha === d;
                return (
                  <Pressable
                    key={d}
                    role="button"
                    aria-label={`Dejar para ${cuando(d, hoy)}`}
                    aria-selected={elegido}
                    onPress={() => cerrar(() => dejarPara(labor, d))}
                    className={`min-w-[76px] items-center rounded-3xl px-3 py-3 active:scale-95 ${elegido ? "bg-primary" : "bg-stage"}`}
                  >
                    <Text className={elegido ? "text-primary-foreground text-[15px]" : "text-[15px]"}>{cuando(d, hoy) === "mañana" ? "mañana" : diaDe(d).slice(0, 3)}</Text>
                    <Text className={`font-fuerte text-[26px] leading-8 ${elegido ? "text-primary-foreground" : ""}`}>{Number(d.slice(8))}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}
      </ScrollView>

      <View className="border-border bg-background border-t px-5 pt-3" style={{ paddingBottom: bottom + 12 }}>
        {hecha ? (
          <Button variant="outline" onPress={() => cerrar(() => desmarcar(labor))}>
            <Text>Todavía no la hago</Text>
          </Button>
        ) : (
          <Button onPress={() => cerrar(() => terminar(labor))}>
            <Check size={24} color={color["primary-foreground"]} strokeWidth={3.2} />
            <Text>¡Listo!</Text>
          </Button>
        )}
      </View>

      {Platform.OS === "ios" ? null : (
        <Pressable role="button" aria-label="Cerrar" onPress={() => router.back()} className="bg-stage absolute top-4 right-4 h-12 w-12 items-center justify-center rounded-full active:scale-95">
          <X size={24} color={color.foreground} strokeWidth={2.6} />
        </Pressable>
      )}
    </View>
  );
}
