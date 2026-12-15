import { CampanaForm, type CampanaAdmin } from "@/components/admin/CampanaForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { isAdmin } from "@/lib/auth/admin";
import { hoyLocal } from "@/lib/climate/alertas";
import { NOMBRE_PLAN, diasQueQuedan } from "@/lib/planes/logica";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const fecha = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Panel › Campaña: el interruptor de la campaña de lanzamiento y la lista fundador. */
export default async function AdminCampanaPage() {
  const supabase = await createClient();
  if (!(await isAdmin(supabase))) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Acceso denegado</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  const admin = createAdminClient();
  const [campanas, lista] = await Promise.all([
    admin.from("gf_campanas").select("*").order("created_at").limit(1),
    admin.from("gf_lista_fundador").select("plan_interes, descuento_pct, descuento_meses"),
  ]);
  const f = campanas.data?.[0];
  if (campanas.error || !f) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader titulo="Campaña" descripcion="Cupo ampliado del plan Gratis y lista fundador." />
        <p className="rounded-2xl border border-dashed px-4 py-6 text-[15px] text-muted-foreground">
          No se pudo leer la campaña. Si la migración 0068 aún no se aplicó, aplícala y vuelve a entrar.
        </p>
      </div>
    );
  }

  const hoy = hoyLocal();
  const campana: CampanaAdmin = {
    id: f.campana_id,
    nombre: f.nombre,
    activa: f.activa,
    desde: f.desde,
    hasta: f.hasta,
    arbolesGratis: f.arboles_gratis,
    especiesTodas: f.especies_todas,
    yemaCompleto: f.yema_completo,
    descuentoPct: f.descuento_pct,
    descuentoMeses: f.descuento_meses,
  };
  const vigente = campana.activa && campana.desde !== null && campana.desde <= hoy && (campana.hasta === null || campana.hasta >= hoy);
  const quedan = vigente ? diasQueQuedan(hoy, campana.hasta) : null;
  const estado = vigente
    ? `Vigente desde el ${fecha(campana.desde!)}${campana.hasta ? `, hasta el ${fecha(campana.hasta)} (quedan ${quedan} días)` : ", sin fecha de término"}.`
    : campana.activa && campana.hasta && campana.hasta < hoy
      ? `Terminó el ${fecha(campana.hasta)}. Para retomarla, pon una fecha nueva y guarda.`
      : "Apagada: el plan Gratis tiene su cupo normal y la lista fundador está cerrada.";

  const filas = lista.data ?? [];
  const porPlan = new Map<string, number>();
  for (const r of filas) porPlan.set(r.plan_interes, (porPlan.get(r.plan_interes) ?? 0) + 1);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader titulo={campana.nombre} descripcion={estado} />

      <CampanaForm key={`${campana.activa}-${campana.hasta}`} campana={campana} hoy={hoy} />

      <section aria-labelledby="lista-fundador" className="flex flex-col gap-2">
        <h2 id="lista-fundador" className="font-heading text-lg font-semibold">
          Lista fundador <span className="font-normal text-muted-foreground tabular-nums">· {filas.length}</span>
        </h2>
        {filas.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no se anota nadie.</p>
        ) : (
          <ul className="max-w-md divide-y divide-border border-y border-border">
            {[...porPlan.entries()].map(([plan, n]) => (
              <li key={plan} className="flex justify-between py-2.5 text-[15px]">
                <span>{NOMBRE_PLAN[plan] ?? plan}</span>
                <span className="font-semibold tabular-nums">{n}</span>
              </li>
            ))}
          </ul>
        )}
        {lista.error ? <p className="text-sm text-destructive">No se pudo leer la lista.</p> : null}
      </section>
    </div>
  );
}
