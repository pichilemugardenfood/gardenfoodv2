import { BAJADA_YEMA, PantallaYema } from "@/components/aprende/PantallaYema";
import { PageHeader } from "@/components/layout/PageHeader";
import { getEspeciePorDbKey } from "@/lib/agronomy";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";
import { UpsellCard } from "@/components/cosechas/UpsellCard";
import { leerIndice, leerProgreso } from "@/lib/aprende/lectura";
import { indiceAbierto, leccionesCerradas } from "@/lib/aprende/logica";
import { leerAcceso } from "@/lib/planes/lectura";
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

  const [params, indice, progreso, arboles, acceso] = await Promise.all([
    searchParams,
    leerIndice(),
    leerProgreso(user.id),
    getArboles(user.id),
    leerAcceso(supabase),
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
  // La pantalla solo conoce las lecciones que el plan deja abrir; lo demás se
  // anuncia abajo, sin enlaces.
  const cerradas = leccionesCerradas(indice, acceso.yemaCompleto);
  const total = cerradas.reduce((s, c) => s + c.lecciones, 0);
  return (
    <div className="flex flex-col gap-8">
      <PantallaYema indice={indiceAbierto(indice, acceso.yemaCompleto)} progreso={progreso} nivelPedido={params.nivel} especies={especies} />
      {total > 0 ? (
        <UpsellCard
          titulo={`${total} lecciones más en Yema completo`}
          descripcion={`${cerradas.map((c) => `${c.nivel}: ${c.lecciones}`).join(" · ")}. Se abren con el plan Full.`}
          plan="full"
          origen="yema"
        />
      ) : null}
    </div>
  );
}
