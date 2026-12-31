import type { Labor } from "@contrato";
import { Check } from "@/componentes/iconos";
import { Pressable, View } from "react-native";
import { cuando } from "@/logica/fechas";
import { resumenDe, tituloDe } from "@/logica/textos";
import { useTema } from "@/tema";
import { FotoFruta } from "./FotoFruta";
import { cn } from "./ui/cn";
import { Text } from "./ui/text";

export function FilaLabor({ labor, hoy, alAbrir, alMarcar }: { labor: Labor; hoy: string; alAbrir: () => void; alMarcar: () => void }) {
  const { color } = useTema();
  const hecha = labor.estado === "hecha";
  const titulo = tituloDe(labor);
  const donde = [labor.huerto, labor.fecha && !hecha ? `Para ${cuando(labor.fecha, hoy)}` : null].filter(Boolean).join(" · ");
  return (
    <View className="flex-row items-center gap-1">
      <Pressable role="button" aria-label={`${titulo}. ${resumenDe(labor)}. Ver cómo se hace`} onPress={alAbrir} className="active:bg-stage flex-1 flex-row items-center gap-3.5 rounded-3xl py-2.5">
        <FotoFruta especie={labor.especie} tipo={labor.tipo} lado={60} className={cn(hecha && "opacity-60")} />
        <View className="flex-1">
          <Text variant="fila" className={cn(hecha && "text-muted-foreground line-through")}>{titulo}</Text>
          {hecha ? null : <Text variant="apoyo" numberOfLines={2}>{resumenDe(labor)}</Text>}
          {donde ? <Text variant="apoyo" className="text-foreground">{donde}</Text> : null}
        </View>
      </Pressable>
      <Pressable role="checkbox" aria-checked={hecha} aria-label={hecha ? `${titulo}: hecha. Tocar para desmarcar` : `Marcar como hecha: ${titulo}`} onPress={alMarcar} className="h-14 w-14 items-center justify-center active:scale-90">
        <View className={cn("h-9 w-9 items-center justify-center rounded-full border-[2.5px]", hecha ? "border-primary bg-primary" : "border-input bg-background")}>
          {hecha ? <Check size={20} color={color["primary-foreground"]} strokeWidth={3.5} /> : null}
        </View>
      </Pressable>
    </View>
  );
}
