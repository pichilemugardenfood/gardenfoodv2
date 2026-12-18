import { UpsellCard } from "@/components/cosechas/UpsellCard";
import { PanelClima } from "@/components/huerto/PanelClima";
import { PageHeader } from "@/components/layout/PageHeader";
import { climaDePerfil } from "@/lib/climate/pronostico";
import { getPerfil } from "@/lib/huerto/data";
import { leerAcceso } from "@/lib/planes/lectura";
import { createClient } from "@/lib/supabase/server";

/** Agenda › Clima del huerto: pronóstico de la comuna y avisos convertibles en tareas. Desde el plan Básico. */
export default async function ClimaHuertoPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const acceso = await leerAcceso(supabase);
  if (!acceso.clima) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader titulo="Clima del huerto" descripcion="Pronóstico de tu comuna, cuánto regar y los avisos de helada, lluvia o calor." />
        <div className="mx-auto w-full max-w-md">
          <UpsellCard
            titulo="El clima del huerto se abre desde el plan Básico"
            descripcion="Pronóstico de 7 días para tu comuna, cuánto regar según el calor y avisos de helada, lluvia o calor que puedes pasar a tus tareas."
            plan="basico"
            origen="clima"
          />
        </div>
      </div>
    );
  }

  const perfil = await getPerfil(user.id);
  const clima = await climaDePerfil(perfil?.comuna);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader titulo="Clima del huerto" descripcion="Pronóstico de tu comuna, cuánto regar y los avisos de helada, lluvia o calor." />
      <PanelClima clima={clima} comuna={perfil?.comuna ?? null} />
    </div>
  );
}
