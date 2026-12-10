"use client";

import { useMemo, useState } from "react";
import { Flower2, MapPinned } from "lucide-react";

import { DibujoEtapa } from "@/components/fenologia/DibujoEtapa";
import { Badge } from "@/components/ui/badge";
import { aspectoFenologia } from "@/lib/agronomy/aspectoFenologia";
import {
  MESES_ABBR,
  avanceTemporada,
  etapaDelMes,
  hoyEnChile,
  type EtapaId,
  type LineaVida,
} from "@/lib/agronomy/lineaVida";
import { cn } from "@/lib/utils";

/**
 * Propuesta A de fenología: la línea de vida del árbol. Las etapas en orden,
 * ilustradas, con un «Estás aquí» según el mes en Chile y la zona del usuario,
 * y un panel con cómo reconocer la etapa elegida y qué hacer.
 */

/** Color de acento por etapa (barra bajo la tarjeta y meses del año). */
const ACENTO: Record<EtapaId, string> = {
  receso: "#6b7590",
  yema: "#4cbf8a",
  boton: "#4cbf8a",
  flor: "#e8559b",
  cuaja: "#f0a020",
  crece: "#f0a020",
  madura: "var(--primary)",
  post: "#8a6a50",
};

export function LineaVidaArbol({
  linea,
  especieNombre,
  especieSlug,
  zonaNombre,
  className,
}: {
  linea: LineaVida;
  especieNombre: string;
  /** Elige el dibujo de la flor y del fruto; sin él sale el genérico. */
  especieSlug?: string | null;
  zonaNombre?: string | null;
  className?: string;
}) {
  const hoy = useMemo(() => hoyEnChile(), []);
  const actual = etapaDelMes(linea, hoy.mes);
  const [sel, setSel] = useState<EtapaId>(actual?.id ?? linea.etapas[0].id);
  const d = linea.etapas.find((e) => e.id === sel) ?? linea.etapas[0];
  const avance = Math.round(avanceTemporada(linea, hoy.mes, hoy.dia, hoy.diasDelMes) * 100);
  const nombreMin = especieNombre.toLowerCase();
  const aspecto = aspectoFenologia(especieSlug);

  return (
    <div className={cn("flex min-w-0 flex-col gap-4", className)}>
      <section className="flex min-w-0 flex-col gap-5 rounded-3xl border bg-card p-4 sm:p-6" aria-label="Línea de vida del árbol">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="gap-1 rounded-full">
            <Flower2 className="size-3" aria-hidden /> Fenología en tu zona
          </Badge>
          {zonaNombre ? (
            <Badge variant="outline" className="gap-1 rounded-full border-primary/30 bg-primary/5 text-primary">
              <MapPinned className="size-3" aria-hidden /> {zonaNombre}
            </Badge>
          ) : null}
          <Badge variant="outline" className="rounded-full">{especieNombre}</Badge>
        </div>

        {/* Hoy: en qué etapa está y cuánto va de la temporada. */}
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-primary/8 px-4 py-4 sm:px-5">
          <div className="flex min-w-0 flex-[1_1_18rem] flex-col gap-1">
            <span className="text-[13px] font-semibold text-primary">Hoy, {hoy.fecha}</span>
            <span className="font-heading text-lg leading-snug font-bold sm:text-xl">
              {actual ? `Tu ${nombreMin} está en ${actual.nombre.toLowerCase()}` : `Sin etapa definida para ${nombreMin} este mes`}
            </span>
            {actual ? (
              <span className="text-sm text-muted-foreground">En tu zona: {actual.rango}</span>
            ) : null}
          </div>
          <div className="flex min-w-0 flex-[1_1_14rem] flex-col gap-1.5">
            <span className="text-[13px] text-muted-foreground" id="avance-temporada">
              Avance de la temporada · {avance}%
            </span>
            <div
              className="h-2.5 rounded-full bg-primary/15"
              role="progressbar"
              aria-labelledby="avance-temporada"
              aria-valuenow={avance}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-2.5 rounded-full bg-primary" style={{ width: `${avance}%` }} />
            </div>
          </div>
        </div>

        {/* Tira de etapas: carrusel horizontal en móvil, se reparte en escritorio. */}
        <div className="-mx-4 overflow-x-auto px-4 pt-3 pb-1 scrollbar-none sm:-mx-6 sm:px-6">
          <ol className="flex min-w-max gap-2.5 lg:min-w-0">
            {linea.etapas.map((e) => {
              const activa = e.id === sel;
              const aqui = e.id === actual?.id;
              return (
                <li key={e.id} className="flex lg:flex-1">
                  <button
                    type="button"
                    aria-pressed={activa}
                    onClick={() => setSel(e.id)}
                    className={cn(
                      "relative flex min-h-11 w-[7.5rem] flex-col items-center gap-1.5 rounded-2xl border bg-card px-2 pt-4 pb-3 text-center transition-shadow outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:w-full",
                      activa ? "border-2 shadow-md" : "hover:border-foreground/30",
                    )}
                    style={activa ? { borderColor: ACENTO[e.id] } : undefined}
                  >
                    {aqui ? (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-primary-foreground">
                        Estás aquí
                      </span>
                    ) : null}
                    <DibujoEtapa id={e.id} siempreverde={linea.siempreverde} aspecto={aspecto} size={52} />
                    <span className="text-[13px] leading-tight font-semibold">{e.nombre}</span>
                    <span className="text-xs text-muted-foreground">{e.rango}</span>
                    <span className="h-1 w-7 rounded-full" style={{ background: ACENTO[e.id] }} aria-hidden />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        {linea.nota ? <p className="text-xs leading-relaxed text-muted-foreground">{linea.nota}</p> : null}
      </section>

      {/* Detalle de la etapa elegida. */}
      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <section
          className="flex min-w-0 flex-wrap gap-5 rounded-3xl border bg-card p-4 sm:p-6 lg:col-span-2"
          aria-live="polite"
          aria-label={`Etapa: ${d.nombre}`}
        >
          <div className="flex flex-col items-center gap-2.5">
            <div className="flex size-36 items-center justify-center rounded-2xl bg-stage">
              <DibujoEtapa id={d.id} siempreverde={linea.siempreverde} aspecto={aspecto} size={124} label={d.nombre} />
            </div>
            <Badge variant="secondary" className="rounded-full">{d.bbch}</Badge>
          </div>
          <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-4">
            <div>
              <h3 className="font-heading text-2xl font-bold tracking-tight">{d.nombre}</h3>
              <span className="text-sm text-muted-foreground">En tu zona: {d.rango}</span>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold tracking-wide text-primary uppercase">Cómo reconocerla</span>
                <ul className="flex flex-col gap-1.5">
                  {d.ver.map((v) => (
                    <li key={v} className="flex gap-2 text-[15px] leading-snug">
                      <span className="font-bold text-primary" aria-hidden>✓</span>
                      <span>{v}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold tracking-wide text-cosecha uppercase">Qué hacer ahora</span>
                <ul className="flex flex-col gap-1.5">
                  {d.hacer.map((h) => (
                    <li key={h} className="flex gap-2 text-[15px] leading-snug">
                      <span className="font-bold text-cosecha" aria-hidden>→</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-4">
          <section className="flex flex-col gap-2 rounded-3xl border border-amber-300/50 bg-amber-50 p-5 dark:border-amber-400/20 dark:bg-amber-400/10">
            <span className="text-[13px] font-bold text-amber-800 dark:text-amber-300">¿Sabías que?</span>
            <p className="text-[15px] leading-relaxed">{d.dato}</p>
          </section>
          <section className="flex flex-col gap-2.5 rounded-3xl border bg-card p-5">
            <span className="text-[13px] font-semibold text-muted-foreground">Cuándo ocurre en el año</span>
            <ol className="grid grid-cols-12 gap-[3px]" aria-label={`${d.nombre}: ${d.rango}`}>
              {MESES_ABBR.map((m, i) => {
                const en = d.meses.includes(i);
                return (
                  <li key={m} className="flex flex-col items-center gap-1">
                    <span
                      className={cn("h-7 w-full rounded-[5px]", !en && "bg-muted")}
                      style={en ? { background: ACENTO[d.id] } : undefined}
                    />
                    <span className={cn("text-[10px]", i === hoy.mes ? "font-bold text-primary" : "text-muted-foreground")}>{m}</span>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
