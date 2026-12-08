import { CalendarioView } from "@/components/calendario/CalendarioView";
import { sugerenciasDelMes } from "@/lib/calendario/sugerencias";
import { hoyLocal } from "@/lib/climate/alertas";
import { getTareasDelMes } from "@/lib/huerto/data";
import { createClient } from "@/lib/supabase/server";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

export default async function CalendarioPage() {
  await asegurarBaseAgro();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // Año y mes en hora de Chile, no del servidor (UTC en Vercel).
  const [anio, mes] = hoyLocal().split("-").map(Number);
  const mesISO = String(mes).padStart(2, "0");

  const [tareas, sugerencias] = await Promise.all([
    getTareasDelMes(user.id, mesISO, anio),
    sugerenciasDelMes(user.id, mes),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Calendario</h1>
        <p className="text-sm text-muted-foreground">
          Tus actividades agendadas. Toca un día para agregar tareas o sugerencias.
        </p>
      </div>
      <CalendarioView
        tareasMes={tareas}
        sugerencias={sugerencias}
        anioInicial={anio}
        mesInicial={mes - 1}
      />
    </div>
  );
}
