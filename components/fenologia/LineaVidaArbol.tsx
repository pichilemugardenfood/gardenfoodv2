"use client";

import { useMemo, useState } from "react";
import { Flower2, MapPinned } from "lucide-react";

import { Badge } from "@/components/ui/badge";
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

const Rama = () => (
  <>
    <path d="M6 58 L58 6" stroke="#6b4f3a" strokeWidth="4" strokeLinecap="round" fill="none" />
    <path d="M22 42 L14 30 M40 24 L50 20" stroke="#6b4f3a" strokeWidth="3" strokeLinecap="round" fill="none" />
  </>
);

const Hoja = ({ d, fill = "#4f9d5a" }: { d: string; fill?: string }) => <path d={d} fill={fill} />;

function petalos(cx: number, cy: number, r: number, dist: number) {
  return Array.from({ length: 5 }, (_, i) => {
    const a = (-90 + i * 72) * (Math.PI / 180);
    return (
      <circle
        key={i}
        cx={(cx + dist * Math.cos(a)).toFixed(1)}
        cy={(cy + dist * Math.sin(a)).toFixed(1)}
        r={r}
        fill="#f7b6d2"
        stroke="#d94f8c"
        strokeWidth="1.2"
      />
    );
  });
}

function Ilustracion({ id, siempreverde }: { id: EtapaId; siempreverde: boolean }) {
  // Las siempreverdes conservan la hoja: el receso y la postcosecha no se
  // dibujan con la rama pelada ni con hojas cayendo.
  const hojasPersistentes = siempreverde ? (
    <>
      <Hoja d="M30 18 q12 -14 26 -8 q-9 14 -26 8z" />
      <Hoja d="M8 34 q8 -12 18 -6 q-7 10 -18 6z" fill="#5fae5f" />
    </>
  ) : null;

  switch (id) {
    case "receso":
      return siempreverde ? (
        <>{hojasPersistentes}</>
      ) : (
        <>
          <ellipse cx="14" cy="29" rx="2.5" ry="3.5" fill="#8a6a50" />
          <ellipse cx="51" cy="19" rx="2.5" ry="3.5" fill="#8a6a50" />
          <ellipse cx="33" cy="30" rx="2.5" ry="3.5" fill="#8a6a50" />
        </>
      );
    case "yema":
      return (
        <>
          {siempreverde ? <Hoja d="M8 34 q8 -12 18 -6 q-7 10 -18 6z" fill="#5fae5f" /> : null}
          {[
            [14, 28],
            [51, 18],
            [33, 29],
          ].map(([x, y]) => (
            <g key={x}>
              <ellipse cx={x} cy={y} rx="4" ry="5.5" fill="#9c7b5c" />
              <circle cx={x} cy={y - 5} r="2.4" fill="#7cc49a" />
            </g>
          ))}
        </>
      );
    case "boton":
      return (
        <>
          {[
            [14, 27],
            [51, 17],
            [33, 28],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="5" fill="#f2a7c6" stroke="#d94f8c" strokeWidth="1.2" />
          ))}
        </>
      );
    case "flor":
      return (
        <>
          {petalos(15, 26, 5.2, 7)}
          <circle cx="15" cy="26" r="3.1" fill="#f2c14e" />
          {petalos(46, 15, 4.5, 6)}
          <circle cx="46" cy="15" r="2.7" fill="#f2c14e" />
          {petalos(33, 32, 3.8, 5)}
          <circle cx="33" cy="32" r="2.2" fill="#f2c14e" />
        </>
      );
    case "cuaja":
      return (
        <>
          <circle cx="15" cy="29" r="4.5" fill="#8bc34a" stroke="#4f7d2b" strokeWidth="1" />
          <path d="M11 25 l-3 -3 M19 25 l3 -3" stroke="#b07a5a" strokeWidth="1.5" />
          <circle cx="50" cy="20" r="4.5" fill="#8bc34a" stroke="#4f7d2b" strokeWidth="1" />
          <Hoja d="M30 16 q8 -10 18 -6 q-6 10 -18 6z" fill="#5fae5f" />
        </>
      );
    case "crece":
      return (
        <>
          <Hoja d="M30 18 q12 -14 26 -8 q-9 14 -26 8z" />
          <circle cx="17" cy="35" r="10" fill="#a5cf6b" stroke="#5f8f2f" strokeWidth="1.5" />
          <path d="M17 27 v4" stroke="#5f8f2f" strokeWidth="1.5" />
        </>
      );
    case "madura":
      return (
        <>
          <Hoja d="M30 18 q12 -14 26 -8 q-9 14 -26 8z" />
          <circle cx="18" cy="37" r="13" fill="#f4a63a" />
          <path d="M18 24 a13 13 0 0 1 12 17 a14 14 0 0 1 -12 -17z" fill="#e8618c" />
          <path d="M18 26 v22" stroke="#c9822a" strokeWidth="1.2" fill="none" />
        </>
      );
    case "post":
      return siempreverde ? (
        <>{hojasPersistentes}</>
      ) : (
        <>
          <Hoja d="M8 30 q8 -10 16 -4 q-6 9 -16 4z" fill="#e0b43a" />
          <Hoja d="M40 16 q8 -10 16 -4 q-6 9 -16 4z" fill="#d9822b" />
          <Hoja d="M36 48 q8 -8 14 -2 q-6 7 -14 2z" fill="#e0b43a" />
          <path d="M30 58 q3 -4 7 -1" stroke="#c9a03a" strokeWidth="1.5" fill="none" />
        </>
      );
  }
}

function SvgEtapa({ id, siempreverde, size, label }: { id: EtapaId; siempreverde: boolean; size: number; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <Rama />
      <Ilustracion id={id} siempreverde={siempreverde} />
    </svg>
  );
}

export function LineaVidaArbol({
  linea,
  especieNombre,
  zonaNombre,
  className,
}: {
  linea: LineaVida;
  especieNombre: string;
  zonaNombre?: string | null;
  className?: string;
}) {
  const hoy = useMemo(() => hoyEnChile(), []);
  const actual = etapaDelMes(linea, hoy.mes);
  const [sel, setSel] = useState<EtapaId>(actual?.id ?? linea.etapas[0].id);
  const d = linea.etapas.find((e) => e.id === sel) ?? linea.etapas[0];
  const avance = Math.round(avanceTemporada(linea, hoy.mes, hoy.dia, hoy.diasDelMes) * 100);
  const nombreMin = especieNombre.toLowerCase();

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
                    <SvgEtapa id={e.id} siempreverde={linea.siempreverde} size={52} />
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
              <SvgEtapa id={d.id} siempreverde={linea.siempreverde} size={124} label={d.nombre} />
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
