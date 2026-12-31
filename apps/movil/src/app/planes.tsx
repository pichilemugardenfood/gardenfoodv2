import { Image } from "expo-image";
import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Vacio } from "@/componentes/Estados";
import { Check, Plus } from "@/componentes/iconos";
import { Text } from "@/componentes/ui/text";
import { Volver } from "@/componentes/Volver";
import { frutaDe } from "@/datos/especies";
import { loQueTrae } from "@/logica/plan";
import { nombreDelPlan, usePlan, type MiPlan } from "@/servicios/plan";
import { useTema } from "@/tema";

/**
 * Qué plan tiene la persona y qué trae cada uno. Sin precios ni botón de
 * compra: Apple y Google exigen que en la app se venda solo con su sistema.
 */
export default function Planes() {
  const { data, error, isFetching, refetch } = usePlan();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View className="bg-background flex-1" style={{ paddingTop: top + 6 }}>
      <View className="px-5"><Volver atras={null} cerrar={() => router.back()} /></View>
      {data ? (
        <ScrollView contentContainerClassName="gap-8 px-5 pt-1" contentContainerStyle={{ paddingBottom: bottom + 32 }}>
          <MiTarjeta plan={data} />
          <View className="gap-4">
            <Text variant="seccion">{data.clave === "admin" ? "Los planes" : "Los otros planes"}</Text>
            {data.planes.filter((p) => p.clave !== data.clave).map((p) => (
              <View key={p.clave} className="bg-stage gap-3 rounded-[32px] p-5">
                <View>
                  <Text variant="seccion">{p.nombre}</Text>
                  <Text>{p.paraQuien}.</Text>
                </View>
                <Lista items={loQueTrae(p)} />
              </View>
            ))}
          </View>
          <Text variant="apoyo" className="text-center">Por ahora, en la app no se puede cambiar de plan.</Text>
        </ScrollView>
      ) : error && !isFetching ? <Vacio animo="alerta" titulo="No pudimos traer tu plan" bajada={error.message} boton={{ texto: "Volver a intentar", alTocar: () => void refetch() }} /> : <Vacio animo="ganas" titulo="Buscando tu plan…" bajada="Ya casi." />}
    </View>
  );
}

function MiTarjeta({ plan }: { plan: MiPlan }) {
  const suyo = plan.planes.find((p) => p.clave === plan.clave);
  return (
    <View className="bg-secondary gap-5 rounded-[32px] p-5">
      <View>
        <Text className="text-secondary-foreground">Tu plan</Text>
        <Text variant="titulo" className="text-secondary-foreground">{nombreDelPlan(plan)}</Text>
      </View>
      {plan.tipos !== null ? <Cupo tipos={plan.tipos} elegidas={plan.elegidas} /> : <Text variant="fila" className="text-secondary-foreground">Puedes plantar todos los tipos de árbol.</Text>}
      {suyo ? <Lista items={loQueTrae({ ...suyo, tipos: plan.tipos }).slice(plan.tipos === null ? 1 : 0)} /> : null}
    </View>
  );
}

/** Los tipos que ya eligió, en foto, y los lugares que le quedan. */
function Cupo({ tipos, elegidas }: { tipos: number; elegidas: string[] }) {
  const { oscuro, color } = useTema();
  const libres = Math.max(0, tipos - elegidas.length);
  return (
    <View className="gap-3" accessible aria-label={`Elegiste ${elegidas.length} de ${tipos} tipos de árbol`}>
      <Text variant="fila" className="text-secondary-foreground">{elegidas.length} de {tipos} tipos de árbol</Text>
      <View className="flex-row flex-wrap gap-2.5">
        {elegidas.map((e) => {
          const fruta = frutaDe(e);
          return <View key={e} className="h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: fruta ? (oscuro ? fruta.oscuro : fruta.claro) : color.stage }}>{fruta ? <Image source={fruta.foto} style={{ width: 40, height: 40 }} contentFit="contain" alt="" /> : null}</View>;
        })}
        {Array.from({ length: libres }, (_, i) => <View key={i} className="border-secondary-foreground h-14 w-14 items-center justify-center rounded-full border-2 border-dashed opacity-60"><Plus size={20} color={color["secondary-foreground"]} strokeWidth={2.6} /></View>)}
      </View>
    </View>
  );
}

function Lista({ items }: { items: string[] }) {
  const { color } = useTema();
  return (
    <View className="gap-2.5">
      {items.map((t) => (
        <View key={t} className="flex-row gap-3">
          <Check size={22} color={color.primary} strokeWidth={3.2} />
          <Text className="flex-1">{t}</Text>
        </View>
      ))}
    </View>
  );
}
