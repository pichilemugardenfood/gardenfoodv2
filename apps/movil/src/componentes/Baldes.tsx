import type { Labor } from "@contrato";
import { View } from "react-native";
import Svg, { ClipPath, Defs, Path, Rect } from "react-native-svg";
import { enBaldes, fraseRiego } from "@/logica/textos";
import { useTema } from "@/tema";
import { Text } from "./ui/text";

/** Un balde con agua. `lleno`: 1 entero, 0.5 a la mitad. */
function Balde({ lleno, alto = 34 }: { lleno: number; alto?: number }) {
  const { color } = useTema();
  const id = lleno < 1 ? "medio" : "entero";
  const cuerpo = "M7 14 L33 14 L30 39 C30 41 28 42 26 42 L14 42 C12 42 10 41 10 39 Z";
  return (
    <Svg width={(alto * 40) / 46} height={alto} viewBox="0 0 40 46">
      <Defs>
        <ClipPath id={id}>
          <Rect x="0" y={lleno < 1 ? 28 : 17} width="40" height="30" />
        </ClipPath>
      </Defs>
      <Path d="M7 14 C7 -2 33 -2 33 14" fill="none" stroke={color.agua} strokeWidth="2.6" strokeLinecap="round" />
      <Path d={cuerpo} fill={color.background} />
      <Path d={cuerpo} fill={color.agua} clipPath={`url(#${id})`} />
      <Path d={cuerpo} fill="none" stroke={color.agua} strokeWidth="2.6" strokeLinejoin="round" />
    </Svg>
  );
}

const MAXIMO = 5;

/** Cuánta agua, dibujada en baldes de 10 litros. */
export function Agua({ riego, conLitros = false }: { riego: NonNullable<Labor["riego"]>; conLitros?: boolean }) {
  const f = fraseRiego(riego);
  const baldes = enBaldes((riego.litrosMin + riego.litrosMax) / 2);
  const dibujar = baldes <= MAXIMO;
  return (
    <View className="gap-2">
      <View className="flex-row flex-wrap items-center gap-1.5" aria-hidden>
        {dibujar ? Array.from({ length: Math.ceil(baldes) }, (_, i) => <Balde key={i} lleno={Math.min(1, baldes - i)} />) : (
          <>
            <Balde lleno={1} />
            <Text className="font-fuerte text-agua text-[24px] leading-8">× {String(baldes).replace(".", ",")}</Text>
          </>
        )}
      </View>
      <View>
        <Text variant="fila">{f.cuanto}</Text>
        <Text>{f.cada.charAt(0).toUpperCase() + f.cada.slice(1)}</Text>
      </View>
      {conLitros ? <Text variant="apoyo">Un balde trae 10 litros. Son {f.litros} por árbol.</Text> : null}
    </View>
  );
}
