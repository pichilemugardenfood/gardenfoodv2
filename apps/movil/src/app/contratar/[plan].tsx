import { router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Vacio } from "@/componentes/Estados";
import { Check, X } from "@/componentes/iconos";
import { Button } from "@/componentes/ui/button";
import { cn } from "@/componentes/ui/cn";
import { Text } from "@/componentes/ui/text";
import { fechaLarga } from "@/logica/fechas";
import { pesos } from "@/logica/plan";
import { PAGOS_EN_APP, useCobros, useContratar, type Periodo } from "@/servicios/pagos";
import { useTema } from "@/tema";

const abrir = (ruta: string) => void WebBrowser.openBrowserAsync(`https://www.agrofrutal.cl/legal/${ruta}`);

/**
 * El paso antes de pagar: cuánto, cada cuánto y las condiciones que pide la Ley
 * del Consumidor. Tocar «Aceptar y pagar» es la aceptación que queda guardada.
 */
export default function Contratar() {
  const { plan: clave, periodo: elegido } = useLocalSearchParams<{ plan: string; periodo?: string }>();
  const { data, error, isFetching, refetch } = useCobros();
  const contratar = useContratar();
  const { color } = useTema();
  const { bottom } = useSafeAreaInsets();
  const [periodo, setPeriodo] = useState<Periodo>(elegido === "mensual" ? "mensual" : "anual");
  const [pagando, setPagando] = useState(false);

  const plan = PAGOS_EN_APP && data?.abiertos ? data.planes.find((p) => p.clave === clave) : undefined;
  if (!plan) return (
    <View className="bg-background flex-1">
      {data ? <Vacio animo="descanso" titulo="Ese plan no está disponible" bajada="Mira los otros." boton={{ texto: "Volver", alTocar: () => router.back() }} />
        : error && !isFetching ? <Vacio animo="alerta" titulo="No pudimos traer el precio" bajada={error.message} boton={{ texto: "Volver a intentar", alTocar: () => void refetch() }} />
        : <Vacio animo="ganas" titulo="Buscando el precio…" bajada="Ya casi." />}
    </View>
  );

  const cobro = plan[periodo];
  const ahorro = plan.mensual.monto * 12 - plan.anual.monto;
  const actual = data?.suscripcion;

  const pagar = async () => {
    setPagando(true);
    try {
      const url = await contratar.mutateAsync({ plan: plan.clave, periodo, monto: cobro.monto });
      await WebBrowser.openAuthSessionAsync(url, "agrofrutal://pago");
      // Haya pagado o cerrado la página: la siguiente pantalla lo averigua.
      router.dismissTo("/planes");
      router.push("/pago");
    } catch {
      // El mensaje ya está en contratar.error.
    } finally {
      setPagando(false);
    }
  };

  const condiciones = [
    ...(actual?.estado === "activa" ? [`Reemplaza tu plan ${actual.nombre}: ese no se te cobra más.${actual.hasta ? ` Los días que ya pagaste, hasta el ${fechaLarga(actual.hasta)}, no se devuelven ni se suman.` : ""}`] : []),
    `Se cobra hoy y se renueva solo cada ${periodo === "anual" ? "año" : "mes"}, hasta que canceles.`,
    "Cancelas cuando quieras, aquí mismo.",
    `Tienes 10 días para arrepentirte. Escríbenos a ${data!.correo}.`,
    "Pagas en la página de Mercado Pago. Nosotros no vemos tu tarjeta.",
  ];

  return (
    <View className="bg-background flex-1">
      <ScrollView contentContainerClassName="gap-7 px-5 pt-8 pb-6">
        <View className="pr-14">
          <Text>Cambiarte al plan</Text>
          <Text variant="titulo">{plan.nombre}</Text>
        </View>

        <View className="gap-3" role="radiogroup" aria-label="Cada cuánto pagas">
          {(["anual", "mensual"] as const).map((p) => {
            const activo = periodo === p;
            const c = plan[p];
            return (
              <Pressable key={p} role="radio" aria-checked={activo} onPress={() => setPeriodo(p)} className={cn("gap-0.5 rounded-3xl border-[3px] p-5 active:scale-[0.98]", activo ? "border-primary bg-secondary" : "border-border bg-background")}>
                <View className="flex-row items-center gap-3">
                  <Text variant="fila" className="flex-1">{p === "anual" ? "Una vez al año" : "Todos los meses"}</Text>
                  {activo ? <Check size={24} color={color.primary} strokeWidth={3.4} /> : null}
                </View>
                <View className="flex-row flex-wrap items-baseline gap-x-2">
                  <Text variant="tarjeta">{pesos(c.monto)}</Text>
                  <Text>{p === "anual" ? "al año" : "al mes"}</Text>
                  {c.monto < c.lista ? <Text variant="apoyo" className="line-through">{pesos(c.lista)}</Text> : null}
                </View>
                {c.descuento ? <Text>{c.descuento}</Text> : null}
                {p === "anual" ? <Text>Sale a {pesos(c.alMes)} al mes.{ahorro > 0 ? ` Ahorras ${pesos(ahorro)} al año.` : ""}</Text> : null}
              </Pressable>
            );
          })}
          <Text variant="apoyo">Precios con IVA incluido.</Text>
        </View>

        <View className="gap-3">
          {condiciones.map((t) => (
            <View key={t} className="flex-row gap-3">
              <Check size={22} color={color.primary} strokeWidth={3.2} />
              <Text className="flex-1">{t}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View className="border-border bg-background gap-3 border-t px-5 pt-3" style={{ paddingBottom: bottom + 12 }}>
        {contratar.error ? <Text className="text-destructive text-center" role="alert">{contratar.error.message}</Text> : null}
        <Text variant="apoyo" className="text-center">
          Al seguir aceptas los <Text variant="apoyo" role="link" className="text-foreground underline" onPress={() => abrir("terminos")}>Términos</Text> y la <Text variant="apoyo" role="link" className="text-foreground underline" onPress={() => abrir("privacidad")}>Política de privacidad</Text>.
        </Text>
        <Button disabled={pagando} onPress={() => void pagar()}><Text>{pagando ? "Abriendo Mercado Pago…" : `Aceptar y pagar ${pesos(cobro.monto)}`}</Text></Button>
      </View>
      {Platform.OS === "ios" ? null : (
        <Pressable role="button" aria-label="Cerrar" onPress={() => router.back()} className="bg-stage absolute top-4 right-4 h-12 w-12 items-center justify-center rounded-full active:scale-95">
          <X size={24} color={color.foreground} strokeWidth={2.6} />
        </Pressable>
      )}
    </View>
  );
}
