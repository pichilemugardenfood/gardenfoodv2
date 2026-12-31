import type { CobroMovil } from "@contrato";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Vacio } from "@/componentes/Estados";
import { Check, Plus } from "@/componentes/iconos";
import { Button } from "@/componentes/ui/button";
import { cn } from "@/componentes/ui/cn";
import { Text } from "@/componentes/ui/text";
import { Volver } from "@/componentes/Volver";
import { frutaDe } from "@/datos/especies";
import { fechaLarga } from "@/logica/fechas";
import { loQueTrae, pesos } from "@/logica/plan";
import { PAGOS_EN_APP, useCancelarPlan, useCobros, type Periodo } from "@/servicios/pagos";
import { nombreDelPlan, usePlan, type MiPlan } from "@/servicios/plan";
import { useTema } from "@/tema";

/**
 * Qué plan tiene la persona y qué trae cada uno. Precio y botón para cambiarse
 * solo en la versión que se reparte fuera de las tiendas (`PAGOS_EN_APP`).
 */
export default function Planes() {
  const { data, error, isFetching, refetch } = usePlan();
  const { data: cobros } = useCobros();
  const seVende = PAGOS_EN_APP && cobros?.abiertos;
  const [periodo, setPeriodo] = useState<Periodo>("anual");
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View className="bg-background flex-1" style={{ paddingTop: top + 6 }}>
      <View className="px-5"><Volver atras={null} cerrar={() => router.back()} /></View>
      {data ? (
        <ScrollView contentContainerClassName="gap-8 px-5 pt-1" contentContainerStyle={{ paddingBottom: bottom + 32 }}>
          <MiTarjeta plan={data} />
          <View className="gap-4">
            <Text variant="seccion">{data.clave === "admin" ? "Los planes" : "Los otros planes"}</Text>
            {seVende && cobros.planes.length > 0 ? <CadaCuanto periodo={periodo} ahorro={cobros.ahorroPct} alElegir={setPeriodo} /> : null}
            {data.planes.filter((p) => p.clave !== data.clave).map((p) => {
              const cobro = seVende ? cobros.planes.find((c) => c.clave === p.clave) : undefined;
              return (
              <View key={p.clave} className="bg-stage gap-3 rounded-[32px] p-5">
                <View>
                  <Text variant="seccion">{p.nombre}</Text>
                  <Text>{p.paraQuien}.</Text>
                </View>
                {cobro ? <Precio cobro={cobro} periodo={periodo} /> : null}
                <Lista items={loQueTrae(p)} />
                {cobro ? <Button className="mt-1" onPress={() => router.push(`/contratar/${p.clave}?periodo=${periodo}`)}><Text>Cambiarme a {p.nombre}</Text></Button> : null}
              </View>
              );
            })}
          </View>
          {seVende || data.clave === "admin" ? null : <Text variant="apoyo" className="text-center">Por ahora, en la app no se puede cambiar de plan.</Text>}
        </ScrollView>
      ) : error && !isFetching ? <Vacio animo="alerta" titulo="No pudimos traer tu plan" bajada={error.message} boton={{ texto: "Volver a intentar", alTocar: () => void refetch() }} /> : <Vacio animo="ganas" titulo="Buscando tu plan…" bajada="Ya casi." />}
    </View>
  );
}

/** Mensual o anual, como en la web: parte en anual, que sale más barato. */
function CadaCuanto({ periodo, ahorro, alElegir }: { periodo: Periodo; ahorro: number; alElegir: (p: Periodo) => void }) {
  return (
    <View className="bg-stage flex-row rounded-full p-1" role="radiogroup" aria-label="Cada cuánto pagas">
      {(["mensual", "anual"] as const).map((p) => {
        const activo = periodo === p;
        return (
          <Pressable key={p} role="radio" aria-checked={activo} onPress={() => alElegir(p)} className={cn("min-h-12 flex-1 flex-row items-center justify-center gap-2 rounded-full px-3", activo && "bg-foreground")}>
            <Text className={cn("font-titulo", activo && "text-background")}>{p === "mensual" ? "Mensual" : "Anual"}</Text>
            {p === "anual" && ahorro > 0 ? <View className="bg-calor-suave rounded-full px-2.5 py-0.5"><Text className="font-titulo text-calor text-[15px] leading-5">−{ahorro}%</Text></View> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** El precio dicho «al mes»; el total que se cobra se ve entero antes de pagar. */
function Precio({ cobro, periodo }: { cobro: { mensual: CobroMovil; anual: CobroMovil }; periodo: Periodo }) {
  const { alMes, descuento } = cobro[periodo];
  const sinRebaja = cobro.mensual.lista;
  return (
    <View>
      <View className="flex-row flex-wrap items-baseline gap-x-2">
        <Text className="font-fuerte text-[36px] leading-[42px]">{pesos(alMes)}</Text>
        <Text>al mes</Text>
        {alMes < sinRebaja ? <Text variant="apoyo" className="line-through" aria-label={`Antes ${pesos(sinRebaja)}`}>{pesos(sinRebaja)}</Text> : null}
      </View>
      {descuento ? <Text className="font-titulo text-calor">{descuento}</Text> : null}
      <Text variant="apoyo">{periodo === "anual" ? "Facturado anualmente" : "Facturado cada mes"}</Text>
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
      <Suscripcion />
    </View>
  );
}

/** Qué paga y cuándo, y cómo dejar de pagar. */
function Suscripcion() {
  const { data } = useCobros();
  const cancelar = useCancelarPlan();
  const [seguro, setSeguro] = useState(false);
  const s = data?.suscripcion;
  if (!s) return null;
  if (s.estado === "cancelada") return <Text className="text-secondary-foreground">Cancelaste tu plan {s.nombre} y no se te cobra más.{s.hasta ? ` Lo sigues teniendo hasta el ${fechaLarga(s.hasta)}.` : ""}</Text>;
  return (
    <View className="border-border gap-3 border-t pt-5">
      <Text className="text-secondary-foreground">
        {s.monto ? `Pagas ${pesos(s.monto)} al ${s.periodo === "anual" ? "año" : "mes"} con Mercado Pago.` : "Pagas con Mercado Pago."}{s.hasta ? ` El próximo cobro es el ${fechaLarga(s.hasta)}.` : ""}
      </Text>
      {cancelar.error ? <Text className="text-destructive" role="alert">{cancelar.error.message}</Text> : null}
      {seguro ? (
        <>
          <Text variant="fila" className="text-secondary-foreground">¿Cancelar tu plan {s.nombre}?</Text>
          <Text className="text-secondary-foreground">No se te cobra más{s.hasta ? ` y lo sigues teniendo hasta el ${fechaLarga(s.hasta)}` : ""}. Después pasas al plan Gratis y tus árboles se quedan contigo.</Text>
          <View className="flex-row gap-3">
            <Button variant="outline" className="flex-1" disabled={cancelar.isPending} onPress={() => setSeguro(false)}><Text>No</Text></Button>
            <Button className="bg-destructive flex-1" disabled={cancelar.isPending} onPress={() => cancelar.mutate(undefined, { onSuccess: () => setSeguro(false) })}><Text className="text-background">{cancelar.isPending ? "Cancelando…" : "Sí, cancelar"}</Text></Button>
          </View>
        </>
      ) : <Button variant="outline" onPress={() => setSeguro(true)}><Text>Cancelar mi plan</Text></Button>}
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
