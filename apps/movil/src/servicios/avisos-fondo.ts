import type { SemanaMovil } from "@contrato";
import * as BackgroundTask from "expo-background-task";
import * as TaskManager from "expo-task-manager";
import { leerPendientes, ponerAlDia } from "./avisos";
import { pedirApi } from "./semana";
import { supabase } from "./supabase";

/**
 * Cada tantas horas el teléfono despierta a la app un momento, aunque esté
 * cerrada, para mirar el pronóstico y corregir los avisos. Cuándo lo hace lo
 * decide el teléfono, según la batería y la señal.
 */
const TAREA = "poner-avisos-al-dia";
const CADA_MINUTOS = 4 * 60;

TaskManager.defineTask(TAREA, async () => {
  try {
    if (!(await supabase.auth.getSession()).data.session) return BackgroundTask.BackgroundTaskResult.Success;
    const [semana, filas] = await Promise.all([pedirApi<SemanaMovil>("semana"), leerPendientes()]);
    await ponerAlDia(semana, filas, true);
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    // Sin señal: quedan los que ya estaban programados.
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

void BackgroundTask.registerTaskAsync(TAREA, { minimumInterval: CADA_MINUTOS }).catch(() => {});
