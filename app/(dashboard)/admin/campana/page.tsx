import { CampanaForm, type CampanaAdmin } from "@/components/admin/CampanaForm";
import { CopiarCorreos } from "@/components/admin/CopiarCorreos";
import { PAGOS_HABILITADOS } from "@/lib/payments/plans";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { isAdmin } from "@/lib/auth/admin";
import { hoyLocal } from "@/lib/climate/alertas";
import { NOMBRE_PLAN, diasQueQuedan, formatoCLP, textoDescuento } from "@/lib/planes/logica";
import { NOMBRE_ORIGEN, esOrigen } from "@/lib/planes/origenes";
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
    admin.from("gf_lista_fundador").select("user_id, plan_interes, descuento_pct, descuento_meses, created_at, origen").order("created_at", { ascending: false }),
  ]);
  const cuentasGratis = await admin.from("perfiles").select("id", { count: "exact", head: true }).eq("plan", "gratuito");
  // Quién es cada persona de la lista y qué suscripciones ya usaron el descuento.
  const ids = (lista.data ?? []).map((r) => r.user_id);
  const [personas, conDescuento] = await Promise.all([
    ids.length ? admin.from("perfiles").select("id, nombre, email, plan").in("id", ids) : Promise.resolve({ data: [], error: null }),
    admin
      .from("gf_subscriptions")
      .select("user_id, plan, interval, status, checkout_amount_clp, precio_lista_clp, descuento_pct, descuento_hasta")
      .not("descuento_pct", "is", null)
      .neq("status", "pending")
      .order("descuento_hasta"),
  ]);
  const persona = new Map((personas.data ?? []).map((p) => [p.id, p]));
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
    cuposFundador: f.cupos_fundador ?? 50,
    aviso: f.aviso ?? null,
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
  const porOrigen = new Map<string, number>();
  for (const r of filas) {
    porPlan.set(r.plan_interes, (porPlan.get(r.plan_interes) ?? 0) + 1);
    porOrigen.set(r.origen, (porOrigen.get(r.origen) ?? 0) + 1);
  }
  const nombreOrigen = (o: string) => (esOrigen(o) ? NOMBRE_ORIGEN[o] : o);
  const totalGratis = cuentasGratis.count ?? 0;
  const tasa = totalGratis > 0 ? Math.round((filas.length / totalGratis) * 100) : null;
  const desglose = (m: Map<string, number>, nombre: (k: string) => string) =>
    [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ k, nombre: nombre(k), n }));

  return (
    <div className="flex flex-col gap-8">
      <PageHeader titulo={campana.nombre} descripcion={estado} />

      <CampanaForm key={`${campana.activa}-${campana.hasta}-${campana.nombre}-${campana.aviso}`} campana={campana} hoy={hoy} />

      <section aria-labelledby="lista-fundador" className="flex flex-col gap-2">
        <h2 id="lista-fundador" className="font-heading text-lg font-semibold">
          Lista fundador <span className="font-normal text-muted-foreground tabular-nums">· {filas.length} de {campana.cuposFundador} cupos</span>
        </h2>
        <p className="max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
          {PAGOS_HABILITADOS
            ? "Los pagos están abiertos: quien esté en esta lista ve su precio fundador en el plan Full y se le cobra así al suscribirse."
            : "Los pagos están cerrados. Cuando abran, avísales tú por correo (la app no envía el aviso sola): cada persona entra a Planes, ve su precio con descuento y se suscribe ahí."}
        </p>
        {filas.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no se anota nadie.</p>
        ) : (
          <>
            <p className="text-[15px]">
              <span className="font-semibold tabular-nums">{filas.length}</span> de {totalGratis} cuentas gratis se anotaron
              {tasa !== null ? <span className="tabular-nums"> ({tasa}%)</span> : null}. A cada una se le respeta el descuento que aparece en su fila.
            </p>
            <div className="grid gap-6 sm:grid-cols-2">
              {[
                { titulo: "Plan que les interesa", filas: desglose(porPlan, (k) => NOMBRE_PLAN[k] ?? k) },
                { titulo: "Dónde se anotaron", filas: desglose(porOrigen, nombreOrigen) },
              ].map((g) => (
                <div key={g.titulo} className="flex flex-col gap-1">
                  <h3 className="text-sm font-semibold">{g.titulo}</h3>
                  <ul className="divide-y divide-border border-y border-border">
                    {g.filas.map((x) => (
                      <li key={x.k} className="flex justify-between py-2 text-[15px]">
                        <span>{x.nombre}</span>
                        <span className="font-semibold tabular-nums">{x.n}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <h3 className="mt-2 text-sm font-semibold">Personas, de la más reciente a la más antigua</h3>
            <ul className="divide-y divide-border border-y border-border">
              {filas.map((r) => {
                const p = persona.get(r.user_id);
                return (
                  <li key={r.user_id} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-medium">{p?.nombre || p?.email || "Cuenta sin perfil"}</span>
                      {p?.nombre && p.email ? <span className="block truncate text-[13px] text-muted-foreground">{p.email}</span> : null}
                    </span>
                    <span className="shrink-0 text-[13px] text-muted-foreground sm:text-right">
                      <span className="font-medium text-foreground">{NOMBRE_PLAN[r.plan_interes] ?? r.plan_interes}</span> ·{" "}
                      {textoDescuento(r.descuento_pct, r.descuento_meses)} · se anotó el {fecha(r.created_at.slice(0, 10))} desde {nombreOrigen(r.origen)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <CopiarCorreos correos={filas.map((r) => persona.get(r.user_id)?.email).filter((e): e is string => !!e)} />
          </>
        )}
        {lista.error || personas.error ? <p className="text-sm text-destructive">No se pudo leer la lista completa.</p> : null}
      </section>

      <section aria-labelledby="con-descuento" className="flex flex-col gap-2">
        <h2 id="con-descuento" className="font-heading text-lg font-semibold">
          Suscripciones con descuento fundador{" "}
          <span className="font-normal text-muted-foreground tabular-nums">· {conDescuento.data?.length ?? 0}</span>
        </h2>
        <p className="max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
          El descuento fundador es para siempre: Mercado Pago cobra el mismo monto en cada renovación. Solo las suscripciones con fecha de término
          (campañas antiguas) necesitan pasar al precio de lista al vencer, y la app todavía no lo hace sola.
        </p>
        {conDescuento.error ? (
          <p className="text-sm text-destructive">No se pudieron leer las suscripciones. Si la migración 0069 aún no se aplicó, aplícala.</p>
        ) : (conDescuento.data ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">Nadie ha usado el descuento todavía.</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {(conDescuento.data ?? []).map((s, i) => (
              <li key={i} className="flex flex-col gap-0.5 py-3 text-[13px] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <span className="text-[15px] font-medium">
                  {NOMBRE_PLAN[s.plan] ?? s.plan} {s.interval === "yearly" ? "anual" : "mensual"} · {s.status}
                </span>
                <span className="text-muted-foreground tabular-nums sm:text-right">
                  paga {formatoCLP(s.checkout_amount_clp ?? 0)} en vez de {formatoCLP(s.precio_lista_clp ?? 0)} ({s.descuento_pct}%) {s.descuento_hasta ? `hasta el ${fecha(s.descuento_hasta)}` : "para siempre"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
