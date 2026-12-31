import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import type { Aviso, Canal } from "@/logica/avisos";

/** Los avisos del teléfono. Todo pasa aquí adentro: no se usa ningún servicio de afuera ni se registra el equipo. */
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export interface Permiso { dado: boolean; sePuedePedir: boolean }
const deRespuesta = (r: Notifications.NotificationPermissionsStatus): Permiso => ({ dado: r.granted || r.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL, sePuedePedir: r.canAskAgain });

/** En Android cada tipo se puede callar por separado, y deben existir antes de pedir permiso. */
const CANALES: Record<Canal, { nombre: string; importancia: Notifications.AndroidImportance }> = {
  clima: { nombre: "Clima", importancia: Notifications.AndroidImportance.HIGH },
  tareas: { nombre: "Lo pendiente", importancia: Notifications.AndroidImportance.DEFAULT },
  consejos: { nombre: "Recomendaciones", importancia: Notifications.AndroidImportance.DEFAULT },
};
const prepararCanales = async () => {
  if (Platform.OS !== "android") return;
  for (const [id, c] of Object.entries(CANALES)) await Notifications.setNotificationChannelAsync(id, { name: c.nombre, importance: c.importancia });
};

export const verPermiso = async (): Promise<Permiso> => deRespuesta(await Notifications.getPermissionsAsync());
export async function pedirPermiso(): Promise<Permiso> {
  await prepararCanales();
  return deRespuesta(await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } }));
}

const mandar = (a: Aviso) =>
  Notifications.scheduleNotificationAsync({
    identifier: a.id,
    content: { title: a.titulo, body: a.texto, sound: "default" },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: a.cuando, channelId: a.canal },
  });

/** Deja programado justo esto y nada más. */
export async function programar(avisos: Aviso[]): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (avisos.length === 0) return;
  await prepararCanales();
  // El iPhone guarda 64 como máximo, y con 30 hay para dos semanas.
  for (const a of avisos.slice(0, 30)) await mandar(a);
}

export async function mandarPrueba(): Promise<void> {
  await prepararCanales();
  await mandar({ id: "prueba", canal: "clima", titulo: "¡Así te voy a avisar!", texto: "Si ves esto, los avisos funcionan.", cuando: new Date(Date.now() + 5000) });
}

/** Avisa cuando se abre la app tocando un aviso, una vez por toque. */
export function useAvisoTocado(alTocar: () => void) {
  const respuesta = Notifications.useLastNotificationResponse();
  const [visto, setVisto] = useState<string | null>(null);
  const toque = respuesta ? `${respuesta.notification.request.identifier}${respuesta.notification.date}` : null;
  useEffect(() => {
    if (!toque || toque === visto) return;
    setVisto(toque);
    Notifications.clearLastNotificationResponse();
    alTocar();
  }, [toque, visto, alTocar]);
}
