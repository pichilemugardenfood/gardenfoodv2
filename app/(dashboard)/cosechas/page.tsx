import {
  AgregarRegistro,
  Estadisticas,
  Historial,
  ProduccionChart,
  DistribucionEspecieChart,
} from "@/components/cosechas/CosechasView";
import { UpsellCard } from "@/components/cosechas/UpsellCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ESPECIES } from "@/lib/agronomy";
import { getRegistros } from "@/lib/cosechas/data";
import { createClient } from "@/lib/supabase/server";

/**
 * Mi huerto › Bitácora de cosechas. Los logros se movieron a su propia
 * sub-pestaña (`/cosechas/logros`).
 */
export default async function CosechasPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [registros, perfil] = await Promise.all([
    getRegistros(user.id),
    supabase.from("perfiles").select("plan").eq("id", user.id).maybeSingle(),
  ]);

  const plan = perfil.data?.plan ?? "gratuito";
  const esAdmin = plan === "admin";
  const puedeAnalitica = plan === "cosecha" || plan === "full" || esAdmin;
  const especies = ESPECIES.map((e) => e.dbKey);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Bitácora de cosechas</h1>
        <p className="text-sm text-muted-foreground">Registro de tu producción por temporada y por especie.</p>
      </div>

      <Estadisticas registros={registros} />

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Registrar cosecha</CardTitle>
            <CardDescription>Anota qué produjo tu huerto esta temporada.</CardDescription>
          </CardHeader>
          <CardContent>
            <AgregarRegistro especies={especies} />
          </CardContent>
        </Card>
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Historial</CardTitle>
          </CardHeader>
          <CardContent>
            <Historial registros={registros} />
          </CardContent>
        </Card>
      </div>

      {puedeAnalitica ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ProduccionChart registros={registros} />
          </div>
          <div className="lg:col-span-4">
            <DistribucionEspecieChart registros={registros} />
          </div>
        </div>
      ) : (
        <UpsellCard
          titulo="Analítica de producción"
          descripcion="Kg por especie, comparativas de temporadas y exportación de registros. Disponible en los planes Cosecha y Full."
        />
      )}
    </div>
  );
}
