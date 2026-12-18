import { RecomendacionesView, type UbicacionRecomendacion } from "@/components/recomendaciones/RecomendacionesView";
import { PageHeader } from "@/components/layout/PageHeader";
import { getEspeciesPorZona, getZonaIdDeComuna } from "@/lib/agronomy";
import { comunaDeHuerto, getEspeciesPorComuna } from "@/lib/agronomy/aptitud";
import { comunaTieneAptitud } from "@/lib/agronomy/aptitud-comuna";
import { buscarComuna } from "@/lib/agronomy/comunas";
import { getZonaDeComuna } from "@/lib/agronomy/catalogos";
import { getHuertos, getPerfil } from "@/lib/huerto/data";
import { createClient } from "@/lib/supabase/server";
import { asegurarBaseAgro, asegurarComuna } from "@/lib/agronomy/base-servidor";
import { leerCupoEspecies } from "@/lib/planes/lectura";

/**
 * Aprende › Aptas para mi zona.
 *
 * Las recomendaciones son de UN lugar a la vez: la comuna del perfil o la de
 * cada huerto (que sale de dónde está dibujado). El veredicto se calcula con
 * el clima de esa comuna (horas frío, grados día, heladas); solo si la comuna
 * no tiene dato propio se usa la matriz de su zona agroclimática. Quien tiene huertos en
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
  const [perfil, huertos, params, cupo] = await Promise.all([
    getPerfil(user.id),
    getHuertos(user.id),
    searchParams,
    leerCupoEspecies(supabase),
  ]);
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
  // Razones y clima de la comuna, antes de clasificar: la lista dice por qué.
  const { clima } = await asegurarComuna(comuna);
  const oficial = comuna ? buscarComuna(comuna)?.comuna : null;
  const porComuna = !!oficial && comunaTieneAptitud(oficial);
  // Comuna desconocida: se clasifica con la zona neutra, como hace getZonaDeComuna.
  const { si, riesgo, no } = oficial ? getEspeciesPorComuna(oficial) : getEspeciesPorZona(zonaId ?? 7);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader titulo="Aptas para mi zona" descripcion={comuna ? `Qué funciona en ${comuna}, primero las recomendadas.` : "Qué puedes cultivar en tu comuna."} />
      <RecomendacionesView
        si={si}
        riesgo={riesgo}
        no={no}
        zonaNombre={zona?.nombre ?? "Santiago Norte"}
        clima={clima}
        porComuna={porComuna}
        comuna={comuna}
        isFallback={fallback}
        ubicaciones={ubicaciones}
        ubicacionActiva={activa?.id ?? null}
        cupo={cupo}
      />
    </div>
  );
}
