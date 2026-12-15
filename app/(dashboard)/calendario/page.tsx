import { redirect } from "next/navigation";
import { CalendarioView } from "@/components/calendario/CalendarioView";
import { PageHeader } from "@/components/layout/PageHeader";
import { getEspeciePorDbKey } from "@/lib/agronomy";
import { sugerenciasDelMes } from "@/lib/calendario/sugerencias";
import { contarTareasEntre } from "@/lib/bitacora/lectura";
import { esLunes, semanaDe, tocaAvisoDeLunes } from "@/lib/bitacora/logica";
import { hoyLocal } from "@/lib/climate/alertas";
import { leerAcceso } from "@/lib/planes/lectura";
import { diaFueraDeAgenda, ultimoDiaDeAgenda } from "@/lib/planes/logica";
import { getTareasDelMes } from "@/lib/huerto/data";
import { createClient } from "@/lib/supabase/server";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

/**
 * Agenda › Calendario y tareas. Una sola pantalla en dos mitades: el mes a la
 * izquierda y, a la derecha, las tareas del día elegido y las sugeridas del
 * mes. Antes eran dos pestañas (Calendario y Tareas sugeridas) y había que ir
 * y volver para agendar.
 *
 * El mes va en la dirección (`?mes=AAAA-MM`) para que al cambiarlo el servidor
 * traiga las tareas y sugerencias de ese mes.
 */
export default async function CalendarioPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string | string[] }>;
}) {
  await asegurarBaseAgro();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // Año y mes en hora de Chile, no del servidor (UTC en Vercel).
  const hoy = hoyLocal();
  const pedido = (await searchParams).mes;
  const valido = typeof pedido === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(pedido);
  const [anio, mes] = (valido ? pedido : hoy).split("-").map(Number);

  // El plan decide hasta qué día llega la agenda. Un mes que empieza después
  // de ese día no se muestra: se vuelve al mes en curso.
  const acceso = await leerAcceso(supabase);
  const agendaHasta = ultimoDiaDeAgenda(hoy, acceso.diasCalendario);
  if (diaFueraDeAgenda(`${anio}-${String(mes).padStart(2, "0")}-01`, agendaHasta)) redirect("/calendario");

  const [tareas, sugerencias] = await Promise.all([
    getTareasDelMes(user.id, String(mes).padStart(2, "0"), anio),
    sugerenciasDelMes(user.id, mes),
  ]);

  // El aviso de comienzo de semana: solo los lunes, mirando el mes en curso,
  // y solo si no hay nada agendado de lunes a domingo.
  let avisoLunes = false;
  if (esLunes(hoy) && !valido) {
    const { lunes, domingo } = semanaDe(hoy);
    const enLaSemana = await contarTareasEntre(supabase, user.id, lunes, domingo);
    avisoLunes = enLaSemana != null && tocaAvisoDeLunes(hoy, enLaSemana, sugerencias.length);
  }

  const nombre = (clave: string) => getEspeciePorDbKey(clave)?.nombre ?? clave;
  const nombres = Object.fromEntries(
    tareas.filter((t) => t.especie).map((t) => [t.especie as string, nombre(t.especie as string)]),
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        titulo="Calendario y tareas"
        descripcion="Elige un día en el calendario para ver lo que toca hacer y agendar las tareas sugeridas."
      />
      <CalendarioView
        key={`${anio}-${mes}`}
        tareasMes={tareas}
        sugerencias={sugerencias.map((s) => ({ ...s, especieNombre: nombre(s.dbKey) }))}
        nombres={nombres}
        anio={anio}
        mes={mes}
        hoy={hoy}
        avisoLunes={avisoLunes}
        agendaHasta={agendaHasta}
      />
    </div>
  );
}
