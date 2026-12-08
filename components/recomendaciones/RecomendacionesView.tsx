"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Pie, PieChart } from "recharts";
import type { EspeciePorZona } from "@/lib/agronomy";

function ViabBadge({ v }: { v: string }) {
  if (v === "si") return <Badge className="bg-primary text-primary-foreground">Recomendado</Badge>;
  if (v === "riesgo") return <Badge className="bg-cosecha/15 text-cosecha-ink">Con riesgo</Badge>;
  return <Badge variant="secondary">No recomendado</Badge>;
}

/**
 * Una especie no apta en la zona elegida no enlaza a su ficha de cuidados:
 * ver riego, poda y nutrición de un palto en Pichilemu invita a plantarlo. Se
 * muestra la razón y, para verla, hay que elegir otra zona.
 */
function Section({ title, items, sinFicha = false, zonaNombre, sufijoFicha = "" }: { title: string; items: EspeciePorZona[]; sinFicha?: boolean; zonaNombre?: string; sufijoFicha?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{title} — {items.length}</h3>
      {items.length === 0 ? <p className="text-xs text-muted-foreground">—</p> : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {items.map((e) => (
            <li key={e.slug} className={sinFicha ? "overflow-hidden rounded-lg border border-dashed bg-muted/30" : "row-click overflow-hidden rounded-lg border bg-card"}>
              <FilaEspecie href={sinFicha ? null : `/especies/${e.slug}${sufijoFicha}`}>
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={e.imagen} alt={e.nombre} width={48} height={48} className="h-12 w-12 object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">{e.nombre}</span>
                    <ViabBadge v={e.viabilidad} />
                  </div>
                  <span className="text-xs text-muted-foreground line-clamp-2">{e.descripcion}</span>
                  {e.viabRazon ? <span className="text-[11px] text-muted-foreground italic">{e.viabRazon}</span> : null}
                  {sinFicha ? (
                    <span className="text-[11px] font-medium text-muted-foreground">
                      No apta en {zonaNombre ?? "esta zona"}: no se puede plantar aquí. Elige otra zona para ver su ficha.
                    </span>
                  ) : null}
                </div>
              </FilaEspecie>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FilaEspecie({ href, children }: { href: string | null; children: React.ReactNode }) {
  if (!href) return <div className="flex gap-3 p-3 opacity-80">{children}</div>;
  return (
    <Link href={href} className="flex gap-3 p-3">
      {children}
    </Link>
  );
}

export type UbicacionRecomendacion = { id: string; etiqueta: string; comuna: string; href: string };

type Props = {
  si: EspeciePorZona[];
  riesgo: EspeciePorZona[];
  no: EspeciePorZona[];
  zonaNombre: string;
  comuna: string | null;
  isFallback?: boolean;
  /** Comuna del perfil y cada huerto, cada uno con su zona. */
  ubicaciones?: UbicacionRecomendacion[];
  ubicacionActiva?: string | null;
};

export function RecomendacionesView({ si, riesgo, no, zonaNombre, comuna, isFallback, ubicaciones = [], ubicacionActiva }: Props) {
  const sufijo = ubicacionActiva && ubicacionActiva !== "perfil" ? `?huerto=${encodeURIComponent(ubicacionActiva)}` : "";
  if (!comuna) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>¿Qué puedo cultivar?</CardTitle>
          <CardDescription>Configura tu comuna para ver recomendaciones.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Ve a tu perfil y guarda tu comuna. Usamos tu zona agroclimática para filtrar las 30 especies.</p>
          <Link href="/perfil" className="mt-3 inline-flex text-sm font-medium text-primary underline">Ir a perfil</Link>
        </CardContent>
      </Card>
    );
  }

  const chartData = [
    { name: "Recomendadas", value: si.length, fill: "var(--primary)" },
    { name: "Con riesgo", value: riesgo.length, fill: "var(--chart-2)" },
    { name: "No recomendadas", value: no.length, fill: "var(--muted)" },
  ];

  return (
    <div className="flex flex-col gap-6">
      {ubicaciones.length > 1 ? (
        <nav aria-label="Zona a consultar" className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Tienes huertos en más de un lugar. Cada uno tiene su zona:
          </span>
          <ul className="flex flex-wrap gap-2">
            {ubicaciones.map((u) => (
              <li key={u.id}>
                <Link
                  href={u.href}
                  aria-current={u.id === ubicacionActiva ? "page" : undefined}
                  className={
                    u.id === ubicacionActiva
                      ? "inline-flex min-h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                      : "inline-flex min-h-10 items-center rounded-full border bg-card px-4 text-sm font-medium hover:border-foreground/40"
                  }
                >
                  {u.etiqueta}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <Card className="overflow-hidden rounded-2xl">
        <CardHeader>
          <CardTitle>Recomendadas para {zonaNombre}</CardTitle>
          <CardDescription>{comuna} {isFallback ? "· zona por defecto (Santiago Norte)" : ""} — 30 especies clasificadas</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-[1.2fr_0.8fr] sm:items-center">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary"><span className="size-2 rounded-full bg-primary" />{si.length} recomendadas</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cosecha/10 px-2.5 py-1 font-medium text-cosecha-ink"><span className="size-2 rounded-full bg-cosecha" />{riesgo.length} con riesgo</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-muted-foreground">{no.length} no recomendadas</span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">Basado en viabilidad por zona agroclimática — filtrado para tu comuna, no genérico.</p>
          </div>
          <ChartContainer config={{ value: { label: "especies" } }} className="mx-auto h-[140px] w-full">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={36} outerRadius={58} strokeWidth={2} />
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>
      {/* La ficha se abre evaluada en el mismo huerto que se está mirando. */}
      <Section title="Recomendadas" items={si} sufijoFicha={sufijo} />
      <Section title="Con riesgo" items={riesgo} sufijoFicha={sufijo} />
      <Section title="No aptas en esta zona" items={no} sinFicha zonaNombre={zonaNombre} />
    </div>
  );
}
