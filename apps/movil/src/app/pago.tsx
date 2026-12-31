import { router } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Hortelano } from "@/arte/Hortelano";
import { Button } from "@/componentes/ui/button";
import { Text } from "@/componentes/ui/text";
import { usePagoRecien } from "@/servicios/pagos";
import { nombreDelPlan, usePlan } from "@/servicios/plan";

const irA = (ruta: "/huerto" | "/planes") => router.dismissTo(ruta);

/** Al volver de Mercado Pago: ¿resultó? Se pregunta solo, por unos segundos. */
export default function Pago() {
  const { data, listo, seSigueMirando, isFetching, refetch } = usePagoRecien();
  const { data: plan } = usePlan();
  const { top, bottom } = useSafeAreaInsets();
  const nombre = data ? (plan?.planes.find((p) => p.clave === data.plan)?.nombre ?? (plan ? nombreDelPlan(plan) : "")) : "";

  return (
    <View className="bg-background flex-1 px-5" style={{ paddingTop: top + 24, paddingBottom: bottom + 14 }}>
      <View className="flex-1 items-center justify-center gap-2" role="status" aria-live="polite">
        <Hortelano animo={listo ? "feliz" : seSigueMirando ? "ganas" : "descanso"} ancho={190} salto={listo ? 1 : 0} />
        <Text variant="titulo" className="mt-4 text-center">{listo ? `¡Ya tienes el plan ${nombre}!` : seSigueMirando ? "Revisando tu pago…" : "Todavía no vemos tu pago"}</Text>
        <Text className="text-center">
          {listo ? "Mercado Pago te manda el comprobante al correo." : seSigueMirando ? "Son unos segundos." : "Si lo terminaste, puede tardar un minuto. Si lo dejaste a medias, no se te cobró nada."}
        </Text>
      </View>
      {listo ? <Button onPress={() => irA("/huerto")}><Text>Ir a mi huerto</Text></Button> : (
        <View className="gap-3">
          {seSigueMirando ? null : <Button disabled={isFetching} onPress={() => void refetch()}><Text>{isFetching ? "Revisando…" : "Revisar de nuevo"}</Text></Button>}
          <Button variant="secondary" onPress={() => irA("/planes")}><Text>Volver a los planes</Text></Button>
        </View>
      )}
    </View>
  );
}
