import { NativeTabs } from "expo-router/native-tabs";
import { Platform } from "react-native";
import { porHacer } from "@/logica/labores";
import { useSemana } from "@/servicios/semana";
import { useTema } from "@/tema";

/** La barra es la del sistema: vidrio en iPhone, Material en Android. */
export default function Pestanas() {
  const { color } = useTema();
  const { data } = useSemana();
  const quedan = data ? porHacer(data.labores, data.hoy).length : 0;
  return (
    <NativeTabs
      tintColor={color.primary}
      minimizeBehavior="onScrollDown"
      // Con cuatro pestañas, Android esconde los nombres si no se le pide.
      labelVisibilityMode="labeled"
      // Android tiñe la barra con los colores del fondo de pantalla de cada persona.
      // En iPhone se deja el vidrio del sistema.
      {...(Platform.OS === "android" ? { backgroundColor: color.background, indicatorColor: color.secondary, rippleColor: color.secondary, iconColor: { default: color["muted-foreground"], selected: color.primary }, labelStyle: { default: { color: color["muted-foreground"] }, selected: { color: color.primary } } } : {})}
      badgeBackgroundColor={color.primary}
      badgeTextColor={color["primary-foreground"]}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Mi semana</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "checklist", selected: "checklist" }} md="checklist" />
        {quedan > 0 ? <NativeTabs.Trigger.Badge>{String(quedan)}</NativeTabs.Trigger.Badge> : null}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="huerto">
        <NativeTabs.Trigger.Label>Mi huerto</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "tree", selected: "tree.fill" }} md="park" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="yema">
        <NativeTabs.Trigger.Label>Yema</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "graduationcap", selected: "graduationcap.fill" }} md="school" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="yo">
        <NativeTabs.Trigger.Label>Yo</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "person", selected: "person.fill" }} md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
