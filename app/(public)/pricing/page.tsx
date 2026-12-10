import { PricingView } from "@/components/pricing/PricingView";
import { createClient } from "@/lib/supabase/server";
import type { PlanAcceso } from "@/lib/payments/plans";
import { metadatosPagina } from "@/lib/sitio";

export const metadata = metadatosPagina({
  titulo: "Planes y precios",
  descripcion:
    "Empieza gratis con tu huerto frutal: calendario de labores por comuna y fichas de especie. Compara lo que incluye cada plan de AgroFrutal.",
  ruta: "/pricing",
});

/**
 * Planes. Se lee el plan en el servidor para marcar «Estás aquí» en el que la
 * persona ya tiene, en vez de ofrecerle crear una cuenta que ya existe.
 */
export default async function PricingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let planActual: PlanAcceso | null = null;
  if (user) {
    const { data } = await supabase.from("perfiles").select("plan").eq("id", user.id).maybeSingle();
    planActual = (data?.plan as PlanAcceso | undefined) ?? "gratuito";
  }

  return <PricingView planActual={planActual} />;
}
