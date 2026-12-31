import { router } from "expo-router";
import { Check } from "@/componentes/iconos";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Input } from "@/componentes/ui/input";
import { Text } from "@/componentes/ui/text";
import { useComunas, useGuardarComuna, useSemana } from "@/servicios/semana";
import { useTema } from "@/tema";

const simple = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function ElegirComuna() {
  const { data: comunas, error } = useComunas();
  const { data: semana } = useSemana();
  const guardar = useGuardarComuna();
  const { color } = useTema();
  const { bottom } = useSafeAreaInsets();
  const [busca, setBusca] = useState("");
  const q = simple(busca.trim());
  const lista = (comunas ?? []).filter((c) => simple(c.comuna).includes(q)).sort((a, b) => Number(simple(b.comuna).startsWith(q)) - Number(simple(a.comuna).startsWith(q)));
  const fallo = guardar.error?.message ?? error?.message;

  return (
    <View className="bg-background flex-1 px-5 pt-2">
      <Input value={busca} onChangeText={setBusca} placeholder="Escribe tu comuna" aria-label="Busca tu comuna" autoCorrect={false} autoFocus returnKeyType="search" />
      {fallo ? <Text className="text-destructive pt-3" role="alert">{fallo}</Text> : null}
      <FlatList
        data={lista}
        keyExtractor={(c) => c.comuna}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: bottom + 24, paddingTop: 8 }}
        ListEmptyComponent={<Text className="py-8 text-center">{comunas ? "No la encontramos. Revisa cómo la escribiste." : fallo ? "" : "Buscando comunas…"}</Text>}
        renderItem={({ item }) => (
          <Pressable role="button" disabled={guardar.isPending} onPress={() => guardar.mutate(item.comuna, { onSuccess: () => router.back() })} className="border-border active:bg-stage min-h-16 flex-row items-center border-b py-2">
            <View className="flex-1">
              <Text variant="fila">{item.comuna}</Text>
              <Text variant="apoyo">{item.region}</Text>
            </View>
            {(guardar.isPending ? guardar.variables : semana?.comuna) === item.comuna ? <Check size={24} color={color.primary} strokeWidth={3} /> : null}
          </Pressable>
        )}
      />
    </View>
  );
}
