import { useEffect } from "react";
import { BackHandler, Pressable } from "react-native";
import { useTema } from "@/tema";
import { ArrowLeft, X } from "./iconos";

/**
 * Volver un paso dentro de una pantalla de varios pasos. Con `atras`, el botón
 * de Android hace lo mismo en vez de cerrar todo; sin él, se comporta normal.
 */
export function Volver({ atras, cerrar }: { atras: (() => void) | null; cerrar: () => void }) {
  const { color } = useTema();
  useEffect(() => {
    if (!atras) return;
    const s = BackHandler.addEventListener("hardwareBackPress", () => { atras(); return true; });
    return () => s.remove();
  }, [atras]);
  const Icono = atras ? ArrowLeft : X;
  return (
    <Pressable role="button" aria-label={atras ? "Volver" : "Cerrar"} onPress={atras ?? cerrar} className="active:bg-stage -ml-3 h-14 w-14 items-center justify-center rounded-full">
      <Icono size={28} color={color.foreground} strokeWidth={2.6} />
    </Pressable>
  );
}
