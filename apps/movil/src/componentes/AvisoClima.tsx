import type { ClimaMovil } from "@contrato";
import { CloudRain, Snowflake, Sun, type LucideIcon } from "@/componentes/iconos";
import { View } from "react-native";
import { cuando } from "@/logica/fechas";
import { useTema, type NombreColor } from "@/tema";
import { Text } from "./ui/text";

type Aviso = ClimaMovil["avisos"][number];

const VISTA: Record<Aviso["tipo"], { Icono: LucideIcon; tinta: NombreColor; suave: NombreColor; que: string; haz: string }> = {
  helada: { Icono: Snowflake, tinta: "helada", suave: "helada-suave", que: "Viene una helada", haz: "Tapa con una tela los brotes y las flores antes de la noche." },
  lluvia: { Icono: CloudRain, tinta: "agua", suave: "agua-suave", que: "Va a llover", haz: "" },
  calor: { Icono: Sun, tinta: "calor", suave: "calor-suave", que: "Viene mucho calor", haz: "Riega temprano y da sombra a los más chicos." },
  sequia: { Icono: Sun, tinta: "calor", suave: "calor-suave", que: "Está muy seco", haz: "Revisa que la tierra no esté dura." },
};

/** Lo que viene del cielo y qué hacer. Solo el aviso más serio: el resto distrae. */
export function AvisoClima({ aviso, hoy }: { aviso: Aviso; hoy: string }) {
  const { color } = useTema();
  const { Icono, tinta, suave, que, haz } = VISTA[aviso.tipo];
  const primero = [...aviso.fechas].sort()[0];
  const saltaRiego = aviso.tipo === "lluvia" && /saltear/.test(aviso.detalle);
  return (
    <View className="flex-row items-center gap-4 rounded-3xl p-4" style={{ backgroundColor: color[suave] }} role="alert">
      <Icono size={34} color={color[tinta]} strokeWidth={2.2} />
      <View className="flex-1 gap-0.5">
        <Text variant="fila" style={{ color: color[tinta] }}>{`${que} ${primero ? cuando(primero, hoy) : ""}`.trim()}</Text>
        <Text style={{ color: color[tinta] }}>{saltaRiego ? "Ese día no hace falta regar." : haz || aviso.detalle}</Text>
      </View>
    </View>
  );
}
