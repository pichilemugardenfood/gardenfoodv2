import { PanelClima } from "@/components/huerto/PanelClima";
import { PageHeader } from "@/components/layout/PageHeader";
import { climaDePerfil } from "@/lib/climate/open-meteo";
import { getPerfil } from "@/lib/huerto/data";
import { createClient } from "@/lib/supabase/server";

/** Agenda › Clima del huerto: pronóstico de la comuna y avisos convertibles en tareas. */
export default async function ClimaHuertoPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const perfil = await getPerfil(user.id);
  const clima = await climaDePerfil(perfil?.comuna);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader titulo="Clima del huerto" descripcion="Pronóstico de tu comuna, cuánto regar y los avisos de helada, lluvia o calor." />
      <PanelClima clima={clima} comuna={perfil?.comuna ?? null} />
    </div>
  );
}
