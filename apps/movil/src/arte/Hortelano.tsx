import { useEffect } from "react";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Circle, G, Line, Path } from "react-native-svg";
import { useTema } from "@/tema";

/** Cómo está el hortelano: con ganas, feliz porque terminó, atento a una helada o descansando. */
export type Animo = "ganas" | "feliz" | "alerta" | "descanso";

const HOJA = "#4f7347";
const CHUPALLA = "#c3c867";
const CARA = "#f5db4a";
const TINTA = "#26351f";

/**
 * El hortelano del logo, con cara. La figura es la misma de la marca: hojas
 * por brazos, chupalla, pala y horqueta.
 */
export function Hortelano({ animo, ancho = 170, salto = 0 }: { animo: Animo; ancho?: number; /** Cada vez que cambia, da un brinco. */ salto?: number }) {
  // De noche los cerros son oscuros: las herramientas se aclaran para no perderse.
  const herramienta = useTema().oscuro ? "#a3b98f" : "#355032";
  const y = useSharedValue(0);
  const quieto = useReducedMotion();

  useEffect(() => {
    if (salto === 0 || quieto) return;
    y.set(withSequence(withTiming(-16, { duration: 170, easing: Easing.out(Easing.quad) }), withDelay(20, withSpring(0, { damping: 9, stiffness: 220 }))));
  }, [salto, quieto, y]);

  const estilo = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const brazo = "M3 58 C9 80 34 90 56 97 C82 105 93 128 93 162 C93 178 91 188 88 198 C86 174 82 154 72 136 C60 117 44 108 28 99 C8 88 0 76 3 58 Z";

  return (
    <Animated.View style={estilo} aria-hidden>
      <Svg width={ancho} height={ancho} viewBox="0 0 200 200">
        {animo !== "descanso" ? (
          <G>
            <Line x1="42" y1="60" x2="50" y2="96" stroke={herramienta} strokeWidth="6" strokeLinecap="round" />
            <Path d="M24 36 C22 22 30 15 38 17 C47 19 53 34 57 53 C58 56 56 58 54 58 L31 64 C28 65 27 63 26 60 C25 52 24 44 24 36 Z" fill={herramienta} />
            <Line x1="161" y1="60" x2="152" y2="96" stroke={herramienta} strokeWidth="6" strokeLinecap="round" />
            <Path d="M152 22 L147 48 C146 55 150 57 156 59 L170 62 C177 63 181 61 182 55 L188 29 M170 25 L163 57" fill="none" stroke={herramienta} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </G>
        ) : null}
        <Path d={brazo} fill={HOJA} />
        <G transform="matrix(-1 0 0 1 200 0)">
          <Path d={brazo} fill={HOJA} />
        </G>
        <Circle cx="100" cy="88" r="37" fill={CARA} />
        <Circle cx="76" cy="100" r="6.5" fill="#ee9b3f" opacity="0.55" />
        <Circle cx="124" cy="100" r="6.5" fill="#ee9b3f" opacity="0.55" />
        <Cara animo={animo} />
        <Path d="M53 63 C52 54 66 51 80 54 L120 54 C134 51 148 54 147 63 C146 74 124 80 100 80 C76 80 54 74 53 63 Z" fill={CHUPALLA} />
        <Path d="M76 58 C78 42 80 29 88 27 C95 25 98 30 104 29 C111 28 116 25 120 30 C123 36 124 47 125 58 C110 67 91 67 76 58 Z" fill={CHUPALLA} />
        <Path d="M77 51 C91 61 110 61 124 51 L125 59 C110 68 91 68 76 59 Z" fill={HOJA} />
      </Svg>
    </Animated.View>
  );
}

function Cara({ animo }: { animo: Animo }) {
  const trazo = { stroke: TINTA, strokeWidth: 4, strokeLinecap: "round" as const, fill: "none" };
  if (animo === "feliz")
    return (
      <G>
        <Path d="M80 95 Q86 87 92 95" {...trazo} />
        <Path d="M108 95 Q114 87 120 95" {...trazo} />
        <Path d="M87 103 L113 103 C112 114 106 119 100 119 C94 119 88 114 87 103 Z" fill={TINTA} />
        <Path d="M93 114 C96 110 104 110 107 114 C105 117 103 119 100 119 C97 119 95 117 93 114 Z" fill="#e4604e" />
      </G>
    );
  if (animo === "descanso")
    return (
      <G>
        <Path d="M80 92 Q86 98 92 92" {...trazo} />
        <Path d="M108 92 Q114 98 120 92" {...trazo} />
        <Path d="M93 107 Q100 112 107 107" {...trazo} />
      </G>
    );
  const alerta = animo === "alerta";
  return (
    <G>
      <Circle cx="86" cy="93" r="5" fill={TINTA} />
      <Circle cx="114" cy="93" r="5" fill={TINTA} />
      <Circle cx="87.8" cy="91" r="1.7" fill="#fff" />
      <Circle cx="115.8" cy="91" r="1.7" fill="#fff" />
      {alerta ? <Circle cx="100" cy="111" r="5" fill={TINTA} /> : <Path d="M87 104 Q100 117 113 104" {...trazo} />}
    </G>
  );
}
