import { View } from "react-native";
import { abrirAjustes, type Problema } from "@/servicios/ubicacion";
import { Button } from "./ui/button";
import { Text } from "./ui/text";

const QUE_PASA: Record<Problema, { texto: string; boton: string }> = {
  negado: { texto: "Necesito tu permiso para mostrarte en el mapa. No guardamos dónde estás.", boton: "Dar permiso" },
  cerrado: { texto: "Tu teléfono no me deja ver dónde estás. En los ajustes entra a Permisos, Ubicación, y elige «Mientras se usa la app».", boton: "Abrir los ajustes" },
  apagada: { texto: "La ubicación de tu teléfono está apagada. Préndela y vuelve.", boton: "Prenderla" },
  "no-aparece": { texto: "No pude encontrarte. Sal donde se vea el cielo y prueba otra vez.", boton: "Probar otra vez" },
};

/** Por qué no sale el punto azul y el único paso que lo arregla. */
export function AvisoUbicacion({ problema, alReintentar }: { problema: Problema; alReintentar: () => void }) {
  const { texto, boton } = QUE_PASA[problema];
  return (
    <View className="bg-stage gap-3 rounded-3xl p-4" role="alert">
      <Text>{texto}</Text>
      <Button size="sm" variant="secondary" onPress={() => (problema === "cerrado" || problema === "apagada" ? abrirAjustes(problema) : alReintentar())}><Text>{boton}</Text></Button>
    </View>
  );
}
