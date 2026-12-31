import { NativeTabs } from "expo-router/native-tabs";
import { porHacer } from "@/logica/labores";
import { useSemana } from "@/servicios/semana";
import { useTema } from "@/tema";

/** La barra es la del sistema: vidrio en iPhone, Material en Android. */
export default function Pestanas() {
  const { color } = useTema();
  const { data } = useSemana();
  const quedan = data ? porHacer(data.labores, data.hoy).length : 0;
  return (
    <NativeTabs tintColor={color.primary} minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Mi semana</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "checklist", selected: "checklist" }} md="checklist" />
        {quedan > 0 ? <NativeTabs.Trigger.Badge>{String(quedan)}</NativeTabs.Trigger.Badge> : null}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="huerto">
        <NativeTabs.Trigger.Label>Mi huerto</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "tree", selected: "tree.fill" }} md="park" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="yo">
        <NativeTabs.Trigger.Label>Yo</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "person", selected: "person.fill" }} md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
