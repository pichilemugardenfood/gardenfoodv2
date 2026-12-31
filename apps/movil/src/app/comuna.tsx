import { router } from "expo-router";
import { View } from "react-native";
import { ListaComunas } from "@/componentes/ListaComunas";
import { useGuardarComuna, useSemana } from "@/servicios/semana";

export default function ElegirComuna() {
  const { data } = useSemana();
  const guardar = useGuardarComuna();
  return (
    <View className="bg-background flex-1 px-5 pt-2">
      <ListaComunas
        elegida={guardar.isPending ? guardar.variables : (data?.comuna ?? null)}
        ocupada={guardar.isPending}
        fallo={guardar.error?.message}
        alElegir={(c) => guardar.mutate(c, { onSuccess: () => router.back() })}
      />
    </View>
  );
}
