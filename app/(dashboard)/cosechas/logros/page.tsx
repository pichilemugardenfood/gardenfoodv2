import { Logros, LogrosChart } from "@/components/cosechas/CosechasView";
import { UpsellCard } from "@/components/cosechas/UpsellCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calcularLogros } from "@/lib/cosechas/logros";
import { getRegistros } from "@/lib/cosechas/data";
import { isPaidTier } from "@/lib/payments/plans";
import { createClient } from "@/lib/supabase/server";

/** Mi huerto › Logros: metas por especie y volumen, a partir de la bitácora. */
export default async function LogrosPage() {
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
  const puedeLogros = isPaidTier(plan) || plan === "admin";
  const logros = puedeLogros ? calcularLogros(registros) : [];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Logros</h1>
        <p className="text-sm text-muted-foreground">
          Metas que se desbloquean con lo que registras en la bitácora de cosechas.
        </p>
      </div>

      {puedeLogros ? (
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
      ) : (
        <UpsellCard
          titulo="Logros de cosecha"
          descripcion="Desbloquea medallas por temporadas, especies y volumen cosechado con el plan Huertero."
        />
      )}
    </div>
  );
}
