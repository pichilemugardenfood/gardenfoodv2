import { DIBUJOS } from "@yema/dibujos";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";

/** El dibujo de una lección. Es decorativo: lo que enseña está en el texto. */
export function Ilustracion({ escena, className }: { escena: string; className?: string }) {
  const dibujo = DIBUJOS[escena as keyof typeof DIBUJOS] ?? DIBUJOS.arbol;
  return (
    <View aria-hidden className={`bg-stage w-full overflow-hidden ${className ?? ""}`} style={{ aspectRatio: 200 / 140 }}>
      <SvgXml width="100%" height="100%" xml={`<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid meet">${dibujo}</svg>`} />
    </View>
  );
}
