import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/auth/admin";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getSubscriptionsGrouped, getMRRByTier } from "@/lib/admin/finanzas";

export const dynamic = "force-dynamic";

function formatCLP(n: number) { return `$${n.toLocaleString("es-CL")}`; }

// El estado se lee por color: verde solo para lo que cobra.
const ESTADO: Record<string, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  authorized: { label: "Activa", variant: "default" },
  active: { label: "Activa", variant: "default" },
  trialing: { label: "En prueba", variant: "secondary" },
  pending: { label: "Pendiente", variant: "outline" },
  paused: { label: "Pausada", variant: "outline" },
  canceled: { label: "Cancelada", variant: "destructive" },
  cancelled: { label: "Cancelada", variant: "destructive" },
};

export default async function AdminFinanzasPage({ searchParams }: { searchParams: Promise<{ status?: string; plan?: string }> }) {
  const supabase = await createClient();
  if (!(await isAdmin(supabase))) {
    return <Card><CardHeader><CardTitle>Acceso denegado</CardTitle></CardHeader></Card>;
  }
  const params = await searchParams;
  const { rows } = await getSubscriptionsGrouped(params.status, params.plan, 20, 0);
  const { total, byTier } = await getMRRByTier();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Finanzas</h1>
        <p className="text-sm text-muted-foreground">MRR {formatCLP(total)} · suscripciones por plan/estado</p>
      </div>
      <Card>
        <CardHeader><CardTitle>MRR por tier</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {Object.entries(byTier).map(([tier, v]) => (
            <Badge key={tier} variant="secondary">{tier}: {v.count} × {formatCLP(v.mrr)}</Badge>
          ))}
          {Object.keys(byTier).length===0 ? <span className="text-sm text-muted-foreground">Sin activas</span> : null}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Suscripciones</CardTitle><CardDescription>{rows.length} recientes {params.status ? `· ${params.status}` : ""} {params.plan ? `· ${params.plan}` : ""}</CardDescription></CardHeader>
        <CardContent className="px-0">
          <ul className="divide-y divide-border border-t border-border">
            {rows.map((r) => {
              const e = ESTADO[r.status] ?? { label: r.status, variant: "outline" as const };
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
                  <span className="min-w-40 font-medium capitalize">{r.plan} · {r.interval === "yearly" ? "anual" : "mensual"}</span>
                  <span className="text-[13px] text-muted-foreground tabular-nums">
                    {r.user_id.slice(0, 8)} · {new Date(r.created_at).toLocaleDateString("es-CL")}
                  </span>
                  {r.provider_subscription_id ? (
                    <a
                      href={`https://www.mercadopago.cl/subscriptions/checkout?preapproval_id=${r.provider_subscription_id}&activation=true`}
                      target="_blank"
                      rel="noopener"
                      className="text-[13px] text-primary underline-offset-4 hover:underline"
                    >
                      MP {r.provider_subscription_id.slice(0, 8)}
                    </a>
                  ) : null}
                  <Badge variant={e.variant} className="ml-auto">{e.label}</Badge>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
