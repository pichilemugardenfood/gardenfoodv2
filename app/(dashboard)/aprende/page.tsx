import { BAJADA_YEMA, PantallaYema } from "@/components/aprende/PantallaYema";
import { PageHeader } from "@/components/layout/PageHeader";
import { getEspeciePorDbKey } from "@/lib/agronomy";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";
import { leerIndice, leerProgreso } from "@/lib/aprende/lectura";
import { getArboles } from "@/lib/huerto/data";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Yema: lecciones" };

/** Aprende · Yema: junta las lecciones, el avance de la persona y sus árboles. */
export default async function AprendePage({ searchParams }: { searchParams: Promise<{ nivel?: string }> }) {
  await asegurarBaseAgro();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [params, indice, progreso, arboles] = await Promise.all([
    searchParams,
    leerIndice(),
    leerProgreso(user.id),
    getArboles(user.id),
  ]);

  if (!indice.length) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader titulo="Yema" descripcion={BAJADA_YEMA} />
        <p className="rounded-2xl border border-dashed px-4 py-6 text-[15px] text-muted-foreground">
          No pudimos cargar las lecciones. Revisa tu conexión y vuelve a entrar en unos minutos.
        </p>
      </div>
    );
  }

  const especies = Object.fromEntries(arboles.map((a) => [a.especie, getEspeciePorDbKey(a.especie)?.nombre ?? a.especie]));
  return <PantallaYema indice={indice} progreso={progreso} nivelPedido={params.nivel} especies={especies} />;
}
