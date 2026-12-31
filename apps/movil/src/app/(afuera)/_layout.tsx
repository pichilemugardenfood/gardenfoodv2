import { Stack } from "expo-router";
import { useTema } from "@/tema";

/** Sin sesión siempre se parte en la bienvenida; de ahí se entra o se crea la cuenta. */
export const unstable_settings = { anchor: "entrar" };

export default function Afuera() {
  const { color } = useTema();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.background } }}>
      <Stack.Screen name="entrar" />
      <Stack.Screen name="crear" />
    </Stack>
  );
}
