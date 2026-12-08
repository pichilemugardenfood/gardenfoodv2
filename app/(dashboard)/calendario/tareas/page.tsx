import { Sun } from "lucide-react";
import { TareasSugeridas } from "@/components/calendario/TareasSugeridas";
import { TareasDelDia } from "@/components/huerto/TareasDelDia";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getEspeciePorDbKey } from "@/lib/agronomy";
import { sugerenciasDelMes } from "@/lib/calendario/sugerencias";
import { fechaLargaChile, hoyLocal } from "@/lib/climate/alertas";
import { MESES } from "@/lib/fechas";
import { getTareasDelDia, getTareasDelMes } from "@/lib/huerto/data";
import { createClient } from "@/lib/supabase/server";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

/**
 * Agenda › Tareas sugeridas. Arriba lo de hoy (antes vivía en una pestaña de
 * Mi huerto); abajo lo que la app recomienda este mes, listo para agendar.
 */
export default async function TareasSugeridasPage() {
  await asegurarBaseAgro();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const hoy = hoyLocal();
  const [anio, mes] = hoy.split("-").map(Number);
  const [tareasHoy, tareasMes, sugerencias] = await Promise.all([
    getTareasDelDia(user.id, hoy),
    getTareasDelMes(user.id, String(mes).padStart(2, "0"), anio),
    sugerenciasDelMes(user.id, mes),
  ]);

  const pendientesHoy = tareasHoy.filter((t) => t.estado !== "completada").length;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Tareas sugeridas</h1>
        <p className="text-sm text-muted-foreground">
          Lo que conviene hacer según tus especies, su etapa y el mes. Un toque y queda en tu calendario.
        </p>
      </div>

      <Card className="rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Para hoy</CardTitle>
          <CardDescription className="text-xs capitalize">
            {fechaLargaChile()} · {pendientesHoy} {pendientesHoy === 1 ? "pendiente" : "pendientes"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {tareasHoy.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Sun className="size-4" aria-hidden /> Nada agendado para hoy.
            </p>
          ) : (
            <TareasDelDia tareas={tareasHoy} />
          )}
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3" aria-labelledby="t-sugeridas">
        <h2 id="t-sugeridas" className="font-heading text-lg font-semibold">
          Recomendadas para {MESES[mes - 1].toLowerCase()}
        </h2>
        <TareasSugeridas
          hoy={hoy}
          yaAgendadas={tareasMes.map((t) => t.origenId).filter((x): x is string => !!x)}
          sugerencias={sugerencias.map((s) => ({
            ...s,
            especieNombre: getEspeciePorDbKey(s.dbKey)?.nombre ?? s.dbKey,
          }))}
        />
      </section>
    </div>
  );
}
