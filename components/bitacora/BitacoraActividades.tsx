import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { ETIQUETA_TIPO } from "@/lib/huerto/etiquetas";
import { buttonVariants } from "@/components/ui/button";
import { deResultado, resumir, sumarMeses, type Actividad, type Resultado } from "@/lib/bitacora/logica";
import { MESES } from "@/lib/fechas";
import { cn } from "@/lib/utils";

const SECCIONES: { resultado: Resultado; titulo: string; vacio?: string }[] = [
  { resultado: "no_hecha", titulo: "Agendadas que no hiciste" },
  { resultado: "no_agendada", titulo: "Sugeridas que no agendaste" },
  { resultado: "por_hacer", titulo: "Por hacer" },
  { resultado: "hecha", titulo: "Hechas" },
];

const diaCorto = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("es-CL", { weekday: "short", day: "numeric", timeZone: "UTC" });

/**
 * Las actividades de un mes y qué pasó con cada una. Lo que pide atención va
 * primero: lo agendado que no se hizo y lo sugerido que no se agendó.
 */
export function BitacoraActividades({
  actividades,
  mes,
  hoy,
  nombres,
  base = "/cosechas",
}: {
  /** null: la base no respondió. */
  actividades: Actividad[] | null;
  /** AAAA-MM. */
  mes: string;
  /** AAAA-MM-DD en hora de Chile. */
  hoy: string;
  /** Nombre visible de cada especie, por su clave. */
  nombres: Record<string, string>;
  base?: string;
}) {
  const [anio, m] = mes.split("-").map(Number);
  const nombreMes = MESES[m - 1];
  const esActual = mes === hoy.slice(0, 7);
  const enlace = (n: number) => `${base}?mes=${sumarMeses(mes, n)}`;
  const flecha = cn(buttonVariants({ variant: "ghost", size: "icon" }), "min-h-11 min-w-11");

  const r = resumir(actividades ?? []);
  const cifras = [
    { valor: r.hechas, etiqueta: "Hechas" },
    { valor: r.noHechas, etiqueta: "Agendadas sin hacer" },
    { valor: r.noAgendadas, etiqueta: "Vistas sin agendar" },
  ];

  return (
    <section aria-labelledby="bit-mes" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 id="bit-mes" className="font-heading text-lg font-semibold">
          {nombreMes} {anio}
        </h2>
        <div className="flex items-center">
          <Link href={enlace(-1)} scroll={false} aria-label="Mes anterior" className={flecha}>
            <ChevronLeft className="size-5" aria-hidden />
          </Link>
          {esActual ? (
            <span aria-disabled className={cn(flecha, "pointer-events-none opacity-35")}>
              <ChevronRight className="size-5" aria-hidden />
            </span>
          ) : (
            <Link href={enlace(1)} scroll={false} aria-label="Mes siguiente" className={flecha}>
              <ChevronRight className="size-5" aria-hidden />
            </Link>
          )}
        </div>
      </div>

      {actividades === null ? (
        <p className="rounded-2xl border border-dashed px-4 py-6 text-[15px] text-muted-foreground">
          No pudimos cargar tu bitácora. Revisa tu conexión y vuelve a entrar en unos minutos.
        </p>
      ) : actividades.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed px-4 py-6">
          <p className="max-w-prose text-[15px] text-muted-foreground">
            No hay actividades en {nombreMes.toLowerCase()}. Cuando agendes tareas en la Agenda, aquí queda qué hiciste, qué quedó sin hacer y qué
            sugerencias dejaste pasar.
          </p>
          {esActual ? (
            <Link href="/calendario" className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}>
              Ir a la Agenda
            </Link>
          ) : null}
        </div>
      ) : (
        <>
          <div className="rounded-[1.65rem] bg-stage p-4 sm:p-5">
            <dl className="grid grid-cols-3 divide-x divide-border">
              {cifras.map((c) => (
                <div key={c.etiqueta} className="flex flex-col gap-1 px-3 first:pl-0 last:pr-0">
                  <dd className="font-heading text-3xl leading-none font-semibold tabular-nums">{c.valor}</dd>
                  <dt className="text-[13px] leading-snug text-muted-foreground">{c.etiqueta}</dt>
                </div>
              ))}
            </dl>
            {r.cumplimiento != null || r.porHacer > 0 ? (
              <p className="mt-4 border-t border-border pt-3 text-[13px] text-muted-foreground">
                {[
                  r.cumplimiento != null ? `Hiciste el ${r.cumplimiento}% de lo que agendaste y ya venció` : null,
                  r.porHacer > 0 ? `${r.porHacer} por hacer` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                .
              </p>
            ) : null}
          </div>

          {SECCIONES.map(({ resultado, titulo }) => {
            const lista = deResultado(actividades, resultado);
            if (lista.length === 0) return null;
            return (
              <div key={resultado} className="flex flex-col gap-1">
                <h3 className="text-[15px] font-semibold">
                  {titulo} <span className="font-normal text-muted-foreground tabular-nums">· {lista.length}</span>
                </h3>
                <ul className="divide-y divide-border border-y border-border">
                  {lista.map((a, i) => (
                    <li key={`${a.origenId ?? "propia"}-${a.fecha ?? "sin"}-${i}`} className="flex flex-col gap-0.5 py-2.5">
                      <p className="flex flex-wrap items-baseline gap-x-2 text-[13px] text-muted-foreground">
                        <span className="font-semibold text-foreground">{a.sugerida ? ETIQUETA_TIPO[a.tipo] : "Tarea propia"}</span>
                        {a.especie ? <span>{nombres[a.especie] ?? a.especie}</span> : null}
                        {a.fecha ? <span className="tabular-nums">{diaCorto(a.fecha)}</span> : null}
                        
                      </p>
                      <p className={cn("text-sm leading-relaxed text-pretty", resultado === "hecha" && "text-muted-foreground")}>{a.texto}</p>
                    </li>
                  ))}
                </ul>
                {resultado === "no_agendada" && esActual ? (
                  <Link href="/calendario" className="self-start py-2 text-sm font-medium underline underline-offset-4">
                    Agendarlas en la Agenda
                  </Link>
                ) : null}
              </div>
            );
          })}
        </>
      )}
    </section>
  );
}
