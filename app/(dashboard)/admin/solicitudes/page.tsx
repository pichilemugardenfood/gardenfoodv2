import { GestionSolicitud, RegistrarSolicitud } from "@/components/admin/SolicitudesAdmin";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { isAdmin } from "@/lib/auth/admin";
import { NOMBRE_ESTADO, NOMBRE_TIPO, esTipo, estaAbierta, fechaCorta, prorroga, type EstadoSolicitud } from "@/lib/privacy/solicitudes";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Panel › Solicitudes: derechos de las personas sobre sus datos (Ley 21.719), por orden de vencimiento. */
export default async function AdminSolicitudesPage() {
  if (!(await isAdmin(await createClient()))) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Acceso denegado</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  const { data, error } = await createAdminClient().from("gf_solicitudes_datos").select("*").order("vence_at");
  const filas = data ?? [];
  const ahora = new Date().toISOString();
  const abiertas = filas.filter((s) => estaAbierta(s.estado));
  const cerradas = filas.filter((s) => !estaAbierta(s.estado)).reverse();
  const vencidas = abiertas.filter((s) => Date.parse(s.vence_at) < Date.parse(ahora)).length;

  const grupo = (titulo: string, lista: typeof filas, vacio: string) => (
    <section className="flex flex-col gap-2">
      <h2 className="font-heading text-lg font-semibold">
        {titulo} <span className="font-normal text-muted-foreground tabular-nums">· {lista.length}</span>
      </h2>
      {lista.length === 0 ? (
        <p className="text-sm text-muted-foreground">{vacio}</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {lista.map((s) => {
            const vencida = estaAbierta(s.estado) && Date.parse(s.vence_at) < Date.parse(ahora);
            return (
              <li key={s.id} className="flex flex-col gap-2 py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <span className="text-[15px] font-medium">{esTipo(s.tipo) ? NOMBRE_TIPO[s.tipo] : s.tipo}</span>
                  <span className={vencida ? "text-sm font-semibold text-destructive" : "text-sm text-muted-foreground"}>
                    {estaAbierta(s.estado)
                      ? `${vencida ? "Venció" : "Vence"} el ${fechaCorta(s.vence_at)}${s.prorrogada_at ? " (prorrogada)" : ""}`
                      : `${NOMBRE_ESTADO[s.estado as EstadoSolicitud] ?? s.estado}${s.cerrada_at ? ` el ${fechaCorta(s.cerrada_at)}` : ""}${s.levantado_at ? ", bloqueo levantado" : ""}`}
                  </span>
                </div>
                <p className="text-[13px] text-muted-foreground">
                  <a className="underline underline-offset-2" href={`mailto:${s.correo}`}>
                    {s.correo}
                  </a>{" "}
                  · recibida el {fechaCorta(s.recibida_at)}
                  {s.user_id ? "" : " · sin cuenta asociada"}
                </p>
                {s.detalle ? <p className="max-w-[70ch] text-sm whitespace-pre-line">{s.detalle}</p> : null}
                {s.respuesta ? <p className="max-w-[70ch] text-sm whitespace-pre-line text-muted-foreground">Respuesta: {s.respuesta}</p> : null}
                <GestionSolicitud
                  id={s.id}
                  estado={s.estado}
                  sinCuenta={!s.user_id}
                  puedeProrrogar={prorroga(s) !== null}
                  puedeLevantar={s.tipo === "bloqueo" && s.estado === "aceptada" && !s.levantado_at}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        titulo="Solicitudes de datos"
        descripcion="Plazo legal: 30 días corridos, prorrogables una vez por otros 30. Un bloqueo se responde en 2 días hábiles."
      />
      {error ? (
        <p className="rounded-2xl border border-dashed px-4 py-6 text-[15px] text-muted-foreground">
          No se pudieron leer las solicitudes. Si la migración 0076 aún no se aplicó, aplícala y vuelve a entrar.
        </p>
      ) : (
        <>
          {vencidas > 0 ? (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
              {vencidas === 1 ? "Hay 1 solicitud con el plazo vencido." : `Hay ${vencidas} solicitudes con el plazo vencido.`}
            </p>
          ) : null}
          {grupo("Por responder", abiertas, "No hay solicitudes pendientes.")}
          <RegistrarSolicitud hoy={ahora.slice(0, 10)} />
          {grupo("Respondidas", cerradas, "Todavía no hay solicitudes respondidas.")}
        </>
      )}
    </div>
  );
}
