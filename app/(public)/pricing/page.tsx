import { PricingView } from "@/components/pricing/PricingView";
import { hoyLocal } from "@/lib/climate/alertas";
import type { PlanAcceso } from "@/lib/payments/plans";
import { leerCampanaVigente, leerCuposFundador, leerFundador, leerPlanes } from "@/lib/planes/lectura";
import { esPlanDePago } from "@/lib/planes/logica";
import { esOrigen } from "@/lib/planes/origenes";
import type { Fundador } from "@/lib/planes/tipos";
import { createClient } from "@/lib/supabase/server";
import { metadatosPagina } from "@/lib/sitio";

export const metadata = metadatosPagina({
  titulo: "Planes y precios",
  descripcion:
    "Empieza gratis con tu huerto frutal: calendario de labores por comuna y fichas de especie. Compara lo que incluye cada plan de AgroFrutal.",
  ruta: "/pricing",
});

/**
 * Planes. Los planes y la campaña vigente salen de la base; el plan de la
 * persona se lee en el servidor para marcar «Estás aquí» en el que ya tiene.
 */
export default async function PricingPage({ searchParams }: { searchParams: Promise<{ fundador?: string; origen?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const [
    {
      data: { user },
    },
    planes,
    campana,
    cupos,
  ] = await Promise.all([supabase.auth.getUser(), leerPlanes(), leerCampanaVigente(), leerCuposFundador()]);

  let planActual: PlanAcceso | null = null;
  let fundador: Fundador | null = null;
  if (user) {
    const [perfil, lista] = await Promise.all([
      supabase.from("perfiles").select("plan").eq("id", user.id).maybeSingle(),
      leerFundador(supabase, user.id),
    ]);
    planActual = (perfil.data?.plan as PlanAcceso | undefined) ?? "gratuito";
    fundador = lista;
  }

  return (
    <PricingView
      planes={planes}
      planActual={planActual}
      campana={campana}
      cupos={campana ? cupos : null}
      fundador={fundador}
      hoy={hoyLocal()}
      abrirFundador={esPlanDePago(params.fundador) ? params.fundador : null}
      origenFundador={esOrigen(params.origen) ? params.origen : "planes"}
    />
  );
}
