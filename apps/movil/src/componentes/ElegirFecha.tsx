import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { diasDelMes, hoyEnChile, isoDe, NOMBRES_DE_MES } from "@/logica/fechas";
import { cn } from "./ui/cn";
import { Text } from "./ui/text";

const ANOS_ATRAS = 60;

/**
 * Una fecha pasada, de a un paso: el año, el mes y el día. Se acuerda uno del
 * año antes que del día, y el calendario del sistema parte al revés.
 */
export function ElegirFecha({ valor, alElegir }: { valor: string | null; alElegir: (iso: string) => void }) {
  const hoy = hoyEnChile();
  const [ahoraA, ahoraM, ahoraD] = hoy.split("-").map(Number);
  const [a0, m0, d0] = valor ? valor.split("-").map(Number) : [null, null, null];
  const [ano, setAno] = useState<number | null>(a0);
  const [mes, setMes] = useState<number | null>(m0);
  const [dia, setDia] = useState<number | null>(d0);

  const poner = (a: number, m: number | null, d: number | null) => {
    // Al cambiar de año o de mes, el día puede no existir o no haber llegado.
    const mm = m && a === ahoraA ? Math.min(m, ahoraM) : m;
    const tope = mm ? (a === ahoraA && mm === ahoraM ? ahoraD : diasDelMes(a, mm)) : 31;
    const dd = mm ? Math.min(d ?? 1, tope) : null;
    setAno(a);
    setMes(mm);
    setDia(dd);
    if (mm && dd) alElegir(isoDe(a, mm, dd));
  };

  return (
    <View className="gap-5">
      <View className="gap-2.5">
        <Text variant="fila">¿Qué año?</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="gap-2.5 px-5">
          {Array.from({ length: ANOS_ATRAS + 1 }, (_, i) => ahoraA - i).map((a) => <Ficha key={a} texto={String(a)} activo={ano === a} alTocar={() => poner(a, mes, dia)} />)}
        </ScrollView>
      </View>
      {ano ? (
        <View className="gap-2.5">
          <Text variant="fila">¿Qué mes?</Text>
          <View className="flex-row flex-wrap gap-2.5">
            {NOMBRES_DE_MES.map((n, i) => <Ficha key={n} texto={n} chica activo={mes === i + 1} apagado={ano === ahoraA && i + 1 > ahoraM} alTocar={() => poner(ano, i + 1, dia)} ancho="29%" />)}
          </View>
        </View>
      ) : null}
      {ano && mes ? (
        <View className="gap-2.5">
          <View>
            <Text variant="fila">¿Qué día?</Text>
            <Text variant="apoyo">Si no te acuerdas, deja el 1.</Text>
          </View>
          <View className="-mx-0.5 flex-row flex-wrap">
            {Array.from({ length: diasDelMes(ano, mes) }, (_, i) => i + 1).map((d) => (
              <View key={d} className="p-0.5" style={{ width: `${100 / 7}%` }}>
                <Ficha texto={String(d)} dia activo={dia === d} apagado={ano === ahoraA && mes === ahoraM && d > ahoraD} alTocar={() => poner(ano, mes, d)} />
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

function Ficha({ texto, activo, apagado, chica, dia, ancho, alTocar }: { texto: string; activo: boolean; apagado?: boolean; chica?: boolean; dia?: boolean; ancho?: `${number}%`; alTocar: () => void }) {
  return (
    <Pressable role="radio" aria-checked={activo} aria-label={dia ? `Día ${texto}` : texto} disabled={apagado} onPress={alTocar} className={cn("min-h-12 items-center justify-center border-2 active:scale-95", dia ? "rounded-2xl" : "rounded-full px-5", chica && "grow px-1", activo ? "border-primary bg-primary" : "border-border bg-background", apagado && "opacity-35")} style={ancho ? { flexBasis: ancho } : undefined}>
      <Text className={cn("font-titulo", chica && "text-[15px]", activo && "text-primary-foreground")} numberOfLines={1}>{texto}</Text>
    </Pressable>
  );
}
