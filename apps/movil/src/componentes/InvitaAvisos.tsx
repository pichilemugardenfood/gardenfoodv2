import { View } from "react-native";
import { textoHora } from "@/logica/avisos";
import { sumarDias } from "@/logica/fechas";
import { cambiarPreferencias, encenderAvisos, usePermisoAvisos, usePreferencias } from "@/servicios/avisos";
import { useTema } from "@/tema";
import { useAcciones } from "./acciones";
import { BellRing } from "./iconos";
import { Button } from "./ui/button";
import { Text } from "./ui/text";

/** Pregunta una vez si quiere avisos, con el motivo a la vista. El permiso del teléfono sale al decir que sí. */
export function InvitaAvisos({ hoy }: { hoy: string }) {
  const prefs = usePreferencias();
  const permiso = usePermisoAvisos();
  const { decir } = useAcciones();
  const { color } = useTema();
  if (!prefs || !permiso || prefs.encendidos !== null || (prefs.masTarde && prefs.masTarde > hoy)) return null;
  const si = async () => {
    const p = await encenderAvisos();
    decir(p.dado ? `¡Listo! Te aviso a las ${textoHora(prefs.hora)}.` : "Tu teléfono no me dejó avisarte. Lo puedes cambiar en Yo, Avisos.");
  };
  return (
    <View className="bg-secondary gap-4 rounded-[32px] p-5">
      <View className="flex-row items-center gap-4">
        <BellRing size={38} color={color["secondary-foreground"]} strokeWidth={2.1} />
        <View className="flex-1">
          <Text variant="seccion" className="text-secondary-foreground">¿Te aviso?</Text>
          <Text className="text-secondary-foreground">Si viene una helada, si te toca regar o si dejaste algo pendiente.</Text>
        </View>
      </View>
      <View className="flex-row gap-3">
        <Button variant="ghost" className="px-4" onPress={() => cambiarPreferencias({ masTarde: sumarDias(hoy, 14) })}><Text>Ahora no</Text></Button>
        <Button className="flex-1" onPress={() => void si()}><Text>Sí, avísame</Text></Button>
      </View>
    </View>
  );
}
