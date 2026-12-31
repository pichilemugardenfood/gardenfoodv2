import { router } from "expo-router";
import { useState } from "react";
import { Linking, Platform, Pressable, ScrollView, Switch, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CalendarDays, CloudSun, ListChecks, Sprout, type LucideIcon } from "@/componentes/iconos";
import { Button } from "@/componentes/ui/button";
import { cn } from "@/componentes/ui/cn";
import { Text } from "@/componentes/ui/text";
import { Volver } from "@/componentes/Volver";
import { textoHora, type Aviso, type Canal, type Hora } from "@/logica/avisos";
import { cuando, hoyEnChile } from "@/logica/fechas";
import { mandarPrueba } from "@/servicios/avisador";
import { cambiarPreferencias, encenderAvisos, usePermisoAvisos, usePreferencias, useProximosAvisos } from "@/servicios/avisos";
import { useTema } from "@/tema";

const TIPOS: { canal: Canal; Icono: LucideIcon; nombre: string; detalle: string }[] = [
  { canal: "clima", Icono: CloudSun, nombre: "Clima", detalle: "Heladas, mucho calor y lluvia. Te aviso la tarde antes." },
  { canal: "tareas", Icono: ListChecks, nombre: "Lo pendiente", detalle: "Lo que dejaste para ese día y lo que se te quedó." },
  { canal: "consejos", Icono: Sprout, nombre: "Recomendaciones", detalle: "Lo que les toca a tus árboles. Lunes y jueves." },
];

/** Qué avisa la app en este teléfono, a qué hora, y lo que viene. */
export default function Avisos() {
  const prefs = usePreferencias();
  const permiso = usePermisoAvisos();
  const vienen = useProximosAvisos();
  const { top, bottom } = useSafeAreaInsets();
  const [probando, setProbando] = useState(false);
  if (!prefs || !permiso) return <View className="bg-background flex-1" />;
  const andan = prefs.encendidos === true && permiso.dado;
  const bloqueados = prefs.encendidos === true && !permiso.dado;

  return (
    <View className="bg-background flex-1" style={{ paddingTop: top + 6 }}>
      <View className="px-5"><Volver atras={null} cerrar={() => router.back()} /></View>
      <ScrollView contentContainerClassName="gap-8 px-5 pt-1" contentContainerStyle={{ paddingBottom: bottom + 32 }}>
        <View>
          <Text variant="titulo">Avisos</Text>
          <Text>Te cuento lo importante, aunque la app esté cerrada.</Text>
        </View>

        {bloqueados ? (
          <View className="bg-calor-suave gap-3 rounded-[32px] p-5" role="alert">
            <Text className="text-calor">{permiso.sePuedePedir ? "Falta que tu teléfono me dé permiso para avisarte." : "Tu teléfono no me deja avisarte. En los ajustes, entra a Notificaciones y enciéndelas."}</Text>
            <Button onPress={() => void (permiso.sePuedePedir ? encenderAvisos() : Platform.OS === "web" ? undefined : Linking.openSettings())}><Text>{permiso.sePuedePedir ? "Dar permiso" : "Abrir los ajustes"}</Text></Button>
          </View>
        ) : null}

        {andan ? null : bloqueados ? null : <Button onPress={() => void encenderAvisos()}><Text>Encender los avisos</Text></Button>}

        {andan ? (
          <>
            <View>
              {TIPOS.map((t) => <Fila key={t.canal} {...t} activo={prefs[t.canal]} alCambiar={(v) => cambiarPreferencias({ [t.canal]: v })} />)}
            </View>

            <View className="gap-3">
              <View>
                <Text variant="seccion">¿A qué hora?</Text>
                <Text variant="apoyo">Para lo pendiente y las recomendaciones.</Text>
              </View>
              <View className="flex-row gap-2.5" role="radiogroup" aria-label="Hora de los avisos">
                {([8, 18] as Hora[]).map((h) => (
                  <Pressable key={h} role="radio" aria-checked={prefs.hora === h} onPress={() => cambiarPreferencias({ hora: h })} className={cn("min-h-14 flex-1 items-center justify-center rounded-3xl border-[3px] px-2 active:scale-[0.97]", prefs.hora === h ? "border-primary bg-secondary" : "border-transparent bg-stage")}>
                    <Text className="font-titulo text-center">{textoHora(h)}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View className="gap-3">
              <Text variant="seccion">Lo próximo</Text>
              {vienen.length ? vienen.slice(0, 4).map((a) => <Proximo key={a.id} aviso={a} />) : <Text>Por ahora no hay nada que avisar. Si cambia el clima o anotas algo, aparece aquí.</Text>}
            </View>

            <View className="gap-3">
              <Button variant="secondary" disabled={probando} onPress={() => { setProbando(true); void mandarPrueba().finally(() => setTimeout(() => setProbando(false), 6000)); }}><Text>{probando ? "Llega en 5 segundos…" : "Mandarme uno de prueba"}</Text></Button>
              <Button variant="ghost" onPress={() => cambiarPreferencias({ encendidos: false })}><Text>Apagar todos los avisos</Text></Button>
            </View>
            <Text variant="apoyo">Reviso el clima varias veces al día. Si tu teléfono está en ahorro de batería, abre la app cada par de días para que no se me pase nada.</Text>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Fila({ Icono, nombre, detalle, activo, alCambiar }: { Icono: LucideIcon; nombre: string; detalle: string; activo: boolean; alCambiar: (v: boolean) => void }) {
  const { color } = useTema();
  return (
    <View className="border-border min-h-[84px] flex-row items-center gap-4 border-b py-3">
      <Icono size={28} color={color.primary} strokeWidth={2.3} />
      <View className="flex-1">
        <Text variant="fila">{nombre}</Text>
        <Text variant="apoyo">{detalle}</Text>
      </View>
      <Switch value={activo} onValueChange={alCambiar} aria-label={nombre} trackColor={{ true: color.primary, false: color.input }} thumbColor="#ffffff" />
    </View>
  );
}

function Proximo({ aviso }: { aviso: Aviso }) {
  const { color } = useTema();
  const h = aviso.cuando;
  const dia = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, "0")}-${String(h.getDate()).padStart(2, "0")}`;
  const texto = cuando(dia, hoyEnChile());
  return (
    <View className="bg-stage flex-row items-center gap-4 rounded-3xl p-4">
      <CalendarDays size={26} color={color.primary} strokeWidth={2.2} />
      <View className="flex-1">
        <Text variant="apoyo">{texto.charAt(0).toUpperCase() + texto.slice(1)}, a las {h.getHours()}:{String(h.getMinutes()).padStart(2, "0")}</Text>
        <Text variant="fila">{aviso.titulo}</Text>
        <Text>{aviso.texto}</Text>
      </View>
    </View>
  );
}
