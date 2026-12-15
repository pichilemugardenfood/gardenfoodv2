import { Logros, LogrosChart } from "@/components/cosechas/CosechasView";
import { PageHeader } from "@/components/layout/PageHeader";
import { UpsellCard } from "@/components/cosechas/UpsellCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calcularLogros, logrosVisibles } from "@/lib/cosechas/logros";
import { getRegistros } from "@/lib/cosechas/data";
import { leerAcceso } from "@/lib/planes/lectura";
import { createClient } from "@/lib/supabase/server";

/** Mi huerto › Logros: metas por especie y volumen, a partir de la bitácora. */
export default async function LogrosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [registros, acceso] = await Promise.all([getRegistros(user.id), leerAcceso(supabase)]);

  // El plan decide cuántos logros se ven: los primeros, o todos.
  const todos = calcularLogros(registros);
  const logros = logrosVisibles(todos, acceso.logrosLibres);
  const ocultos = todos.length - logros.length;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader titulo="Logros" descripcion="Metas que se desbloquean con lo que registras en la bitácora de cosechas." />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <LogrosChart logros={logros} />
        </div>
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>Tus logros</CardTitle>
          </CardHeader>
          <CardContent>
            <Logros logros={logros} />
          </CardContent>
        </Card>
      </div>

      {ocultos > 0 ? (
        <UpsellCard
          titulo={`${ocultos} logros más`}
          descripcion="Medallas por temporadas, especies y volumen cosechado. Se ven todos desde el plan Básico."
          plan="basico"
          origen="logros"
        />
      ) : null}
    </div>
  );
}
