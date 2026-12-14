import {
  AgregarRegistro,
  Estadisticas,
  Historial,
  ProduccionChart,
  DistribucionEspecieChart,
} from "@/components/cosechas/CosechasView";
import { BitacoraActividades } from "@/components/bitacora/BitacoraActividades";
import { PageHeader } from "@/components/layout/PageHeader";
import { UpsellCard } from "@/components/cosechas/UpsellCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ESPECIES, getEspeciePorDbKey } from "@/lib/agronomy";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";
import { leerBitacora } from "@/lib/bitacora/lectura";
import { primerDia } from "@/lib/bitacora/logica";
import { hoyLocal } from "@/lib/climate/alertas";
import { getRegistros } from "@/lib/cosechas/data";
import { isPaidTier } from "@/lib/payments/plans";
import { createClient } from "@/lib/supabase/server";

/**
 * Mi huerto › Bitácora. Arriba, las actividades de la agenda y qué pasó con
 * cada una (hecha, sin hacer, sugerida que no se agendó), mes a mes
 * (`?mes=AAAA-MM`). Abajo, el registro de cosechas. Los logros tienen su
 * propia sub-pestaña (`/cosechas/logros`).
 */
export default async function CosechasPage({ searchParams }: { searchParams: Promise<{ mes?: string | string[] }> }) {
  await asegurarBaseAgro();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // El mes en hora de Chile; no se puede pedir uno que aún no llega.
  const hoy = hoyLocal();
  const pedido = (await searchParams).mes;
  const mes = typeof pedido === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(pedido) && pedido <= hoy.slice(0, 7) ? pedido : hoy.slice(0, 7);

  const [actividades, registros, perfil] = await Promise.all([
    leerBitacora(supabase, user.id, primerDia(mes)),
    getRegistros(user.id),
    supabase.from("perfiles").select("plan").eq("id", user.id).maybeSingle(),
  ]);

  const plan = perfil.data?.plan ?? "gratuito";
  const esAdmin = plan === "admin";
  const puedeAnalitica = plan === "cosecha" || plan === "full" || esAdmin;
  const puedeLogros = isPaidTier(plan) || esAdmin;
  const especies = ESPECIES.map((e) => e.dbKey);
  const nombres = Object.fromEntries(
    [...new Set((actividades ?? []).map((a) => a.especie).filter((e): e is string => !!e))].map((e) => [e, getEspeciePorDbKey(e)?.nombre ?? e]),
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        titulo="Bitácora"
        descripcion="Lo que agendaste, lo que hiciste y lo que quedó sin hacer, mes a mes. Más abajo, lo que cosechaste."
      />

      <BitacoraActividades actividades={actividades} mes={mes} hoy={hoy} nombres={nombres} />

      <h2 className="mt-3 border-t border-border pt-6 font-heading text-lg font-semibold">Cosechas</h2>

      <Estadisticas registros={registros} conLogros={puedeLogros} />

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
