import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useComunas } from "@/servicios/semana";
import { useTema } from "@/tema";
import { Check } from "./iconos";
import { Input } from "./ui/input";
import { Text } from "./ui/text";

const simple = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Busca y elige una comuna. Da lo mismo escribir con o sin tildes. */
export function ListaComunas({ elegida, ocupada = false, fallo, alElegir }: { elegida: string | null; ocupada?: boolean; fallo?: string; alElegir: (comuna: string) => void }) {
  const { data: comunas, error, refetch } = useComunas();
  const { color } = useTema();
  const { bottom } = useSafeAreaInsets();
  const [busca, setBusca] = useState("");
  const q = simple(busca.trim());
  const lista = (comunas ?? []).filter((c) => simple(c.comuna).includes(q)).sort((a, b) => Number(simple(b.comuna).startsWith(q)) - Number(simple(a.comuna).startsWith(q)));
  const problema = fallo ?? error?.message;

  return (
    <View className="flex-1">
      <Input value={busca} onChangeText={setBusca} placeholder="Escribe tu comuna" aria-label="Busca tu comuna" autoCorrect={false} autoFocus returnKeyType="search" />
      {problema ? <Text className="text-destructive pt-3" role="alert">{problema}</Text> : null}
      <FlatList
        data={lista}
        keyExtractor={(c) => c.comuna}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: bottom + 24, paddingTop: 8 }}
        ListEmptyComponent={
          error ? (
            <Pressable role="button" onPress={() => void refetch()} className="min-h-14 items-center justify-center"><Text className="font-titulo underline">Volver a intentar</Text></Pressable>
          ) : (
            <Text className="py-8 text-center">{comunas ? "No la encontramos. Revisa cómo la escribiste." : "Buscando comunas…"}</Text>
          )
        }
        renderItem={({ item }) => (
          <Pressable role="button" disabled={ocupada} onPress={() => alElegir(item.comuna)} className="border-border active:bg-stage min-h-16 flex-row items-center border-b py-2">
            <View className="flex-1">
              <Text variant="fila">{item.comuna}</Text>
              <Text variant="apoyo">{item.region}</Text>
            </View>
            {elegida === item.comuna ? <Check size={24} color={color.primary} strokeWidth={3} /> : null}
          </Pressable>
        )}
      />
    </View>
  );
}
