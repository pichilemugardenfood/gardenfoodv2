"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Pie, PieChart } from "recharts";
import { Lock } from "lucide-react";
import { AnotarmeFundador } from "@/components/planes/AnotarmeFundador";
import { bloqueoDeEspecie, type CupoEspecies } from "@/lib/planes/logica";
import type { EspeciePorZona } from "@/lib/agronomy";
import type { ClimaComuna } from "@/lib/agronomy/aptitud-comuna-tipos";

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
function Section({ title, items, sinFicha = false, zonaNombre, sufijoFicha = "", cupo }: { title: string; items: EspeciePorZona[]; sinFicha?: boolean; zonaNombre?: string; sufijoFicha?: string; cupo?: CupoEspecies | null }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{title} — {items.length}</h3>
      {items.length === 0 ? <p className="text-xs text-muted-foreground">—</p> : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {items.map((e) => {
            const bloqueo = !sinFicha && cupo ? bloqueoDeEspecie(e.dbKey, cupo) : null;
            const bloqueadaPorPlan = bloqueo !== null;
            const elegida = !!cupo && (cupo.limite !== null || cupo.soloFaciles) && cupo.elegidas.includes(e.dbKey);
            const cerrada = sinFicha || bloqueadaPorPlan;
            return (
            <li key={e.slug} className={cerrada ? "overflow-hidden rounded-lg border border-dashed bg-muted/30" : "row-click overflow-hidden rounded-lg border bg-card"}>
              <FilaEspecie href={cerrada ? null : `/especies/${e.slug}${sufijoFicha}`}>
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={e.imagen} alt={e.nombre} width={48} height={48} className="h-12 w-12 object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">{e.nombre}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      {elegida ? <Badge variant="outline" className="border-primary/40 text-primary">Tuya</Badge> : null}
                      <ViabBadge v={e.viabilidad} />
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground line-clamp-2">{e.descripcion}</span>
                  {e.viabRazon ? <span className="text-[11px] text-muted-foreground italic">{e.viabRazon}</span> : null}
                  {sinFicha ? (
                    <span className="text-[11px] font-medium text-muted-foreground">
                      No apta en {zonaNombre ?? "esta zona"}: no se puede plantar aquí. Elige otra zona para ver su ficha.
                    </span>
                  ) : bloqueadaPorPlan ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                      <Lock className="size-3" aria-hidden />
                      {bloqueo === "dificultad"
                        ? `Especie ${e.dificultad.toLowerCase()}: su ficha se abre desde el plan Intermedio.`
                        : `Fuera de tus ${cupo?.limite} especies: su ficha se abre con un plan mayor.`}
                    </span>
                  ) : null}
                </div>
              </FilaEspecie>
            </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function FilaEspecie({ href, children }: { href: string | null; children: React.ReactNode }) {
  if (!href) return <div className="flex gap-3 p-3">{children}</div>;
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
  /** Clima medido de la comuna (fact_clima_comuna), si hay. */
  clima?: ClimaComuna | null;
  /** El veredicto salió del clima de la comuna y no de la matriz de su zona. */
  porComuna?: boolean;
  isFallback?: boolean;
  /** Comuna del perfil y cada huerto, cada uno con su zona. */
  ubicaciones?: UbicacionRecomendacion[];
  ubicacionActiva?: string | null;
  /** Cupo de especies del plan: con el cupo completo, solo se abren las fichas elegidas. */
  cupo?: CupoEspecies | null;
};

/** Cuántas lleva elegidas, qué pasa al completar el cupo y qué especies abre un plan mayor. */
function AvisoCupo({ cupo }: { cupo: CupoEspecies }) {
  if (cupo.limite === null && !cupo.soloFaciles) return null;
  const completo = cupo.limite !== null && cupo.elegidas.length >= cupo.limite;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3">
      <p className="max-w-[62ch] text-sm leading-relaxed">
        {cupo.limite !== null ? (
          <>
            <span className="font-semibold tabular-nums">
              {Math.min(cupo.elegidas.length, cupo.limite)} de {cupo.limite}
            </span>{" "}
            especies elegidas.{" "}
          </>
        ) : null}
        <span className="text-muted-foreground">
          {completo
            ? "Puedes ver la clasificación completa, pero solo abrir las fichas de tus especies."
            : `Mientras no completes tu cupo puedes abrir todas las fichas${cupo.soloFaciles ? " de especies fáciles" : ""}. Las eliges al plantar en tu huerto.`}
          {cupo.soloFaciles ? " Las especies moderadas y avanzadas se abren desde el plan Intermedio." : ""}
        </span>
      </p>
      {completo || cupo.soloFaciles ? <AnotarmeFundador origen="limite_especies" variante="outline" /> : null}
    </div>
  );
}

const es = (n: number, decimales = 0) => n.toLocaleString("es-CL", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

/** Los números con los que se decidió qué se da en la comuna. */
function ClimaDeComuna({ comuna, clima }: { comuna: string; clima: ClimaComuna }) {
  const datos: [string, string, string][] = [
    ["Horas frío", `${es(clima.horasFrio)} h`, "mayo a agosto, bajo 7 °C"],
    ["Grados día", es(clima.gradosDia), "septiembre a abril: calor para madurar"],
    ["Heladas", `${es(clima.heladasAno, 1)} días al año`, `${es(clima.heladasPrimavera, 1)} en septiembre y octubre`],
    ["Mínima del año", `${es(clima.tminTipica, 1)} °C`, `la peor en 10 años: ${es(clima.tminPeor10, 1)} °C`],
    ["Días sobre 30 °C", es(clima.diasSobre30, 1), `máxima media de enero: ${es(clima.tmaxEnero, 1)} °C`],
    ["Altitud", `${es(clima.altitud)} m`, clima.influenciaMar >= 0.3 ? "con influencia del mar" : clima.influenciaMar > 0 ? "algo de influencia del mar" : "sin influencia del mar"],
  ];
  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle>El clima de {comuna}</CardTitle>
        <CardDescription>Con estos números se decide qué se da y qué no.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
          {datos.map(([nombre, valor, detalle]) => (
            <div key={nombre} className="flex min-w-0 flex-col">
              <dt className="text-xs text-muted-foreground">{nombre}</dt>
              <dd className="text-base font-semibold tabular-nums">{valor}</dd>
              <dd className="text-[11px] leading-snug text-muted-foreground">{detalle}</dd>
            </div>
          ))}
        </dl>
        {clima.notaPrecision ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Dato menos preciso ({clima.notaPrecision}). Es el promedio de la comuna: tu huerto puede ser más frío o más
            abrigado según la altura y la cercanía al mar.
          </p>
        ) : (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Es el promedio de la comuna: un huerto en una quebrada fría o en una ladera abrigada puede variar.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function RecomendacionesView({ si, riesgo, no, zonaNombre, comuna, clima, porComuna, isFallback, ubicaciones = [], ubicacionActiva, cupo = null }: Props) {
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
          <CardTitle>Recomendadas para {porComuna ? comuna : zonaNombre}</CardTitle>
          <CardDescription>
            {porComuna ? `Zona ${zonaNombre}` : comuna} {isFallback ? "· zona por defecto (Santiago Norte)" : ""} — {si.length + riesgo.length + no.length} especies clasificadas
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-[1.2fr_0.8fr] sm:items-center">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary"><span className="size-2 rounded-full bg-primary" />{si.length} recomendadas</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cosecha/10 px-2.5 py-1 font-medium text-cosecha-ink"><span className="size-2 rounded-full bg-cosecha" />{riesgo.length} con riesgo</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-muted-foreground">{no.length} no recomendadas</span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {porComuna
                ? `Calculado con el clima de ${comuna}: horas frío, grados día y heladas. Dos comunas vecinas pueden dar resultados distintos.`
                : "Basado en la zona agroclimática de tu comuna: todavía no tenemos su clima medido."}
            </p>
          </div>
          <ChartContainer config={{ value: { label: "especies" } }} className="mx-auto h-[140px] w-full">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={36} outerRadius={58} strokeWidth={2} />
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>
      {clima ? <ClimaDeComuna comuna={comuna} clima={clima} /> : null}
      {/* La ficha se abre evaluada en el mismo huerto que se está mirando. */}
      {cupo ? <AvisoCupo cupo={cupo} /> : null}
      <Section title="Recomendadas" items={si} sufijoFicha={sufijo} cupo={cupo} />
      <Section title="Con riesgo" items={riesgo} sufijoFicha={sufijo} cupo={cupo} />
      <Section title={porComuna ? `No aptas en ${comuna}` : "No aptas en esta zona"} items={no} sinFicha zonaNombre={porComuna ? comuna : zonaNombre} />
    </div>
  );
}
