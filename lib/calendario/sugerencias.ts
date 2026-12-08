import type { Sugerencia } from "@/components/calendario/CalendarioView";
import { getEspeciePorDbKey, getTareasDelMes as getTareasAgronomicasDelMes } from "@/lib/agronomy";
import { MESES } from "@/lib/fechas";
import { getCultivos } from "@/lib/huerto/data";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

/**
 * Tareas agronómicas que tocan este mes para las especies del usuario.
 * Las usan el Calendario (para agregarlas a un día) y «Tareas sugeridas».
 *
 * `mes` es 1..12.
 */
export async function sugerenciasDelMes(userId: string, mes: number): Promise<Sugerencia[]> {
  await asegurarBaseAgro();
  const cultivos = await getCultivos(userId);
  const sugerencias: Sugerencia[] = [];
  for (const cultivo of cultivos) {
    const especie = getEspeciePorDbKey(cultivo.especie);
    if (!especie) continue;
    for (const t of getTareasAgronomicasDelMes(especie.dbKey, MESES[mes - 1])) {
      sugerencias.push({
        dbKey: especie.dbKey,
        tipo: t.tipo,
        descripcion: t.descripcion,
        mes: MESES[mes - 1],
      });
    }
  }
  return sugerencias;
}
