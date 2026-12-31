import type { Labor } from "@contrato";
import { randomUUID } from "expo-crypto";
import * as Haptics from "expo-haptics";
import { createContext, use, useCallback, useState, type ReactNode } from "react";
import { Platform } from "react-native";
import { cuando, hoyEnChile } from "@/logica/fechas";
import { hechoDe } from "@/logica/textos";
import { useCambiarLabor } from "@/servicios/semana";
import type { Mensaje } from "./Cinta";

interface Acciones {
  mensaje: Mensaje | null;
  cerrarMensaje: () => void;
  /** Sube cada vez que se termina algo: el hortelano da un brinco. */
  brincos: number;
  decir: (texto: string, deshacer?: () => void) => void;
  terminar: (l: Labor) => void;
  desmarcar: (l: Labor) => void;
  dejarPara: (l: Labor, fecha: string) => void;
}

const Ctx = createContext<Acciones | null>(null);

const vibrar = (f: () => Promise<void>) => {
  if (Platform.OS !== "web") void f().catch(() => {});
};

/** Lo que se puede hacer con una labor. Lo comparten la semana y la hoja de detalle. */
export function ProveedorAcciones({ children }: { children: ReactNode }) {
  const [mensaje, setMensaje] = useState<Mensaje | null>(null);
  const [brincos, setBrincos] = useState(0);
  const decir = (texto: string, deshacer?: () => void) => setMensaje({ id: Date.now(), texto, deshacer });
  const cambiar = useCambiarLabor((m) => {
    vibrar(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
    decir(m);
  });
  const cerrarMensaje = useCallback(() => setMensaje(null), []);

  const terminar = (l: Labor) => {
    vibrar(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
    setBrincos((n) => n + 1);
    if (l.estado === "sugerida") {
      const tareaId = randomUUID();
      cambiar({ accion: "tomar", labor: l, tareaId, fecha: hoyEnChile(), hecha: true });
      decir(hechoDe(l), () => cambiar({ accion: "soltar", labor: l, tareaId }));
    } else {
      cambiar({ accion: "estado", tareaId: l.id, hecha: true });
      decir(hechoDe(l), () => cambiar({ accion: "estado", tareaId: l.id, hecha: false }));
    }
  };

  const desmarcar = (l: Labor) => {
    vibrar(() => Haptics.selectionAsync());
    cambiar({ accion: "estado", tareaId: l.id, hecha: false });
  };

  const dejarPara = (l: Labor, fecha: string) => {
    vibrar(() => Haptics.selectionAsync());
    const texto = `Quedó para ${cuando(fecha, hoyEnChile())}.`;
    if (l.estado === "sugerida") {
      const tareaId = randomUUID();
      cambiar({ accion: "tomar", labor: l, tareaId, fecha, hecha: false });
      decir(texto, () => cambiar({ accion: "soltar", labor: l, tareaId }));
    } else {
      const antes = l.fecha;
      cambiar({ accion: "mover", tareaId: l.id, fecha });
      decir(texto, antes ? () => cambiar({ accion: "mover", tareaId: l.id, fecha: antes }) : undefined);
    }
  };

  return <Ctx value={{ mensaje, cerrarMensaje, brincos, decir, terminar, desmarcar, dejarPara }}>{children}</Ctx>;
}

export function useAcciones(): Acciones {
  const c = use(Ctx);
  if (!c) throw new Error("Falta ProveedorAcciones");
  return c;
}
