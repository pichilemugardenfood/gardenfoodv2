import { RecomendacionesView, type UbicacionRecomendacion } from "@/components/recomendaciones/RecomendacionesView";
import { getEspeciesPorZona, getZonaIdDeComuna } from "@/lib/agronomy";
import { comunaDeHuerto } from "@/lib/agronomy/aptitud";
import { getZonaDeComuna } from "@/lib/agronomy/catalogos";
import { getHuertos, getPerfil } from "@/lib/huerto/data";
import { createClient } from "@/lib/supabase/server";
import { asegurarBaseAgro } from "@/lib/agronomy/base-servidor";

/**
 * Aprende › Aptas para mi zona.
 *
 * Las recomendaciones son de UNA zona a la vez: la de la comuna del perfil o
 * la de cada huerto (que sale de dónde está dibujado). Quien tiene huertos en
 * Pichilemu y en Quillota ve dos listas distintas, y lo que no se da en la
 * zona elegida no muestra su ficha de cuidados hasta que cambie de zona.
 */
export default async function RecomendadasPage({
  searchParams,
}: {
  searchParams: Promise<{ huerto?: string | string[] }>;
}) {
  await asegurarBaseAgro();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const [perfil, huertos, params] = await Promise.all([getPerfil(user.id), getHuertos(user.id), searchParams]);
  const comunaPerfil = perfil?.comuna ?? null;

  const ubicaciones: UbicacionRecomendacion[] = [];
  if (comunaPerfil) {
    ubicaciones.push({ id: "perfil", etiqueta: `Mi comuna · ${comunaPerfil}`, comuna: comunaPerfil, href: "/recomendadas" });
  }
  for (const h of huertos) {
    const comuna = comunaDeHuerto(h.centro);
    if (!comuna) continue;
    ubicaciones.push({ id: h.id, etiqueta: `${h.nombre} · ${comuna}`, comuna, href: `/recomendadas?huerto=${h.id}` });
  }

  const pedido = typeof params.huerto === "string" ? params.huerto : null;
  const activa = ubicaciones.find((u) => u.id === pedido) ?? ubicaciones[0] ?? null;
  const comuna = activa?.comuna ?? null;

  const zonaId = getZonaIdDeComuna(comuna ?? undefined);
  const zona = await getZonaDeComuna(comuna);
  const fallback = !zonaId && !!comuna;
  // getZonaDeComuna ya cae a la zona 7 si la comuna no se conoce; las listas igual.
  const { si, riesgo, no } = getEspeciesPorZona(zonaId ?? 7);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Aptas para mi zona</h1>
        <p className="text-sm text-muted-foreground">
          {comuna ? `Qué funciona en ${comuna}, primero las recomendadas.` : "Qué puedes cultivar en tu comuna."}
        </p>
      </div>
      <RecomendacionesView
        si={si}
        riesgo={riesgo}
        no={no}
        zonaNombre={zona?.nombre ?? "Santiago Norte"}
        comuna={comuna}
        isFallback={fallback}
        ubicaciones={ubicaciones}
        ubicacionActiva={activa?.id ?? null}
      />
    </div>
  );
}
