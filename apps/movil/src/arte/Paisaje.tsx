import type { ClimaMovil } from "@contrato";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Svg, { Circle, G, Line, Path } from "react-native-svg";
import { useTema } from "@/tema";

type Icono = ClimaMovil["dias"][number]["icono"];
export type Cielo = "despejado" | "nublado" | "lluvia";

export function cieloDe(icono: Icono | undefined): Cielo {
  if (!icono || icono === "sol" || icono === "mayormente-sol" || icono === "parcial-nublado") return "despejado";
  return icono === "nublado" || icono === "niebla" ? "nublado" : "lluvia";
}

/** El cielo de hoy sobre los cerros. `alCerro`: alto del cerro de adelante, donde va la frase. */
export function Paisaje({ cielo, alCerro }: { cielo: Cielo; alCerro: number }) {
  const { paisaje: p } = useTema();
  const { width } = useWindowDimensions();
  const alto = alCerro + 120;
  const k = width / 390;
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: p[cielo], overflow: "hidden" }]} aria-hidden>
      <Svg width={width} height={240 * k} viewBox="0 0 390 240" style={{ position: "absolute", top: 0 }}>
        {cielo === "despejado" ? <Circle cx="352" cy="176" r="34" fill={p.sol} /> : null}
        <Nube x={-24} y={172} escala={1} color={p.nube} />
        <Nube x={cielo === "despejado" ? 330 : 300} y={cielo === "despejado" ? 196 : 150} escala={0.8} color={p.nube} />
        {cielo !== "despejado" ? <Nube x={40} y={118} escala={0.62} color={p.nube} /> : null}
        {cielo === "lluvia"
          ? [[24, 226], [50, 234], [322, 206], [350, 214], [372, 202]].map(([x, y]) => <Line key={x} x1={x} y1={y - 12} x2={x - 5} y2={y} stroke="#5f8aa8" strokeWidth="4" strokeLinecap="round" />)
          : null}
      </Svg>
      <Svg width={width} height={alto} viewBox={`0 0 390 ${alto}`} preserveAspectRatio="none" style={{ position: "absolute", bottom: 0 }}>
        <Path d={`M0 62 C70 8 150 14 220 60 C290 104 340 60 390 34 L390 ${alto} L0 ${alto} Z`} fill={p.cerroAtras} />
        <Path d={`M0 100 C90 70 130 118 220 96 C300 76 340 62 390 88 L390 ${alto} L0 ${alto} Z`} fill={p.cerroMedio} />
        <Path d={`M0 142 C80 104 300 100 390 138 L390 ${alto} L0 ${alto} Z`} fill={p.cerro} />
      </Svg>
    </View>
  );
}

function Nube({ x, y, escala, color }: { x: number; y: number; escala: number; color: string }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${escala})`}>
      <Path d="M20 44 C6 44 0 36 0 28 C0 18 9 12 18 14 C22 4 32 -2 44 0 C56 2 62 10 64 18 C76 14 90 22 90 32 C90 40 84 44 76 44 Z" fill={color} />
    </G>
  );
}
