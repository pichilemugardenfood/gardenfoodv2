import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { hojasEncendidas } from "@/logica/labores";

const HOJAS = 18;
const RADIO = 112;
const CENTRO = 140;

/**
 * El avance de la semana: una corona que se va llenando de hojas. Reemplaza a
 * la barra de progreso; el número exacto va escrito debajo, en la frase.
 */
export function Corona({ hechas, total, apagada, children, ancho = 280 }: { hechas: number; total: number; apagada: string; children: ReactNode; ancho?: number }) {
  const encendidas = hojasEncendidas(hechas, total, HOJAS);
  return (
    <View style={{ width: ancho, height: ancho }} className="items-center justify-center" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={hechas} aria-label={`Hiciste ${hechas} de ${total}`}>
      <Svg width={ancho} height={ancho} viewBox="0 0 280 280" style={{ position: "absolute" }}>
        <Circle cx={CENTRO} cy={CENTRO} r={RADIO} stroke={apagada} strokeWidth="3" fill="none" />
      </Svg>
      {Array.from({ length: HOJAS }, (_, i) => (
        <Hoja key={i} i={i} viva={i < encendidas} apagada={apagada} k={ancho / 280} />
      ))}
      {children}
    </View>
  );
}

// La hoja nace en el aro y crece hacia afuera o hacia adentro, alternada como en una rama.
const FORMA = "M0 0 C6 -13 24 -16 40 -5 C28 9 10 11 0 0 Z";

/**
 * Cada hoja es una vista propia y no un grupo del SVG: en el teléfono las vistas
 * se animan solas, pero `scale` dentro de un SVG solo funciona en el navegador.
 */
function Hoja({ i, viva, apagada, k }: { i: number; viva: boolean; apagada: string; k: number }) {
  const crece = useSharedValue(viva ? 1 : 0);
  const quieto = useReducedMotion();
  useEffect(() => {
    crece.set(quieto ? withTiming(viva ? 1 : 0, { duration: 0 }) : viva ? withDelay(120 + (i % 6) * 40, withSpring(1, { damping: 9, stiffness: 150 })) : withTiming(0, { duration: 160 }));
  }, [viva, i, quieto, crece]);
  const estilo = useAnimatedStyle(() => ({ opacity: Math.min(1, crece.get() * 1.6), transform: [{ scale: 0.4 + 0.6 * crece.get() }] }));

  const [w, h] = [42 * k, 34 * k];
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ rotate: `${(i / HOJAS) * 360}deg` }] }]}>
      {/* La base de la hoja queda sobre el aro y gira desde ahí. */}
      <View style={{ position: "absolute", left: CENTRO * k, top: (CENTRO - RADIO) * k - h / 2, width: w, height: h, transformOrigin: "0% 50%", transform: [{ rotate: `${i % 2 ? 26 : -26}deg` }] }}>
        <Svg width={w} height={h} viewBox="0 -17 42 34" style={StyleSheet.absoluteFill}>
          <Path d={FORMA} fill={apagada} />
        </Svg>
        <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: "0% 50%" }, estilo]}>
          <Svg width={w} height={h} viewBox="0 -17 42 34">
            <Path d={FORMA} fill={i % 3 === 1 ? "#6fae3f" : "#0a7d3e"} />
            <Path d="M3 -1 C14 -5 24 -6 33 -5" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          </Svg>
        </Animated.View>
      </View>
    </View>
  );
}
