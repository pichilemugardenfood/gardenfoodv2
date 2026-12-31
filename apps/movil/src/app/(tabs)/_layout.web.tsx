import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from "expo-router/ui";
import { GraduationCap, ListChecks, TreeDeciduous, UserRound, type LucideIcon } from "@/componentes/iconos";
import { Pressable, View } from "react-native";
import { Text } from "@/componentes/ui/text";
import { useTema } from "@/tema";

/**
 * Solo para revisar la app en el navegador: el sistema no tiene una barra
 * inferior en web. En el teléfono se usa la nativa de `_layout.tsx`.
 */
export default function PestanasWeb() {
  const { color } = useTema();
  return (
    <Tabs style={{ flex: 1, height: "100%" }}>
      <View style={{ flex: 1, minHeight: 0 }}>
        <TabSlot style={{ flex: 1, minHeight: 0 }} />
      </View>
      <TabList style={{ flexDirection: "row", justifyContent: "space-around", height: 76, borderTopWidth: 1, borderTopColor: color.border, backgroundColor: color.background }}>
        <TabTrigger name="index" href="/" asChild><Pestana Icono={ListChecks} nombre="Mi semana" /></TabTrigger>
        <TabTrigger name="huerto" href="/huerto" asChild><Pestana Icono={TreeDeciduous} nombre="Mi huerto" /></TabTrigger>
        <TabTrigger name="yema" href="/yema" asChild><Pestana Icono={GraduationCap} nombre="Yema" /></TabTrigger>
        <TabTrigger name="yo" href="/yo" asChild><Pestana Icono={UserRound} nombre="Yo" /></TabTrigger>
      </TabList>
    </Tabs>
  );
}

function Pestana({ Icono, nombre, isFocused, ref: _ref, ...props }: TabTriggerSlotProps & { Icono: LucideIcon; nombre: string }) {
  const { color } = useTema();
  const tinta = isFocused ? color.primary : color["muted-foreground"];
  return (
    <Pressable {...props} role="tab" aria-selected={isFocused} style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 3 }}>
      <Icono size={26} color={tinta} strokeWidth={2.3} />
      <Text className="font-titulo text-[13px] leading-4" style={{ color: tinta }}>{nombre}</Text>
    </Pressable>
  );
}
