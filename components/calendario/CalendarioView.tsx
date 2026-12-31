"use client";

import { AnotarmeFundador } from "@/components/planes/AnotarmeFundador";
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { CalendarPlus, Check, ChevronLeft, ChevronRight, Lock, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { DIAS_SEMANA_CORTA, MESES, fechaISO, grillaDelMes } from "@/lib/fechas";
import { agregarTarea, avanzarEstadoTarea, eliminarTarea } from "@/lib/huerto/actions";
import { AvisoLunes } from "@/components/bitacora/AvisoLunes";
import { ETIQUETA_TIPO } from "@/components/huerto/TareasDelDia";
import { registrarSugerenciasVistas } from "@/lib/bitacora/acciones";
import type { Tarea, TipoTarea } from "@/types";

export interface Sugerencia {
  dbKey: string;
  tipo: TipoTarea;
  descripcion: string;
  mes: string;
  /** Con qué se compara en las tareas ya agendadas (`gf_tareas.origen_id`). */
  origenId: string;
  /** Cuántos árboles y en qué huerto: «3 árboles · Casa». */
  donde: string;
  /** Nombre del huerto; null si el árbol no está en ninguno. */
  huerto: string | null;
  arboles: number;
  /** El riego se calculó sin copa ni edad registradas (árbol adulto de copa media). */
  estimado: boolean;
  /** Comuna del huerto, de la que salen la zona de riego y la macrozona. */
  lugar: string | null;
  /** Etapa del mes en la macrozona del huerto. */
  etapa: string | null;
  /** Litros y días del riego calculado, en números. Solo en las de riego. */
  riego?: { litrosMin: number; litrosMax: number; diasMin: number; diasMax: number };
}

export type SugerenciaConNombre = Sugerencia & { especieNombre: string };

interface Props {
  tareasMes: Tarea[];
  sugerencias: SugerenciaConNombre[];
  /** Nombre visible de cada especie que aparece en las tareas, por su clave. */
  nombres: Record<string, string>;
  anio: number;
  /** 1 a 12. */
  mes: number;
  /** AAAA-MM-DD en hora de Chile. */
  hoy: string;
  /** Es lunes y no hay nada agendado esta semana: se abre el aviso. */
  avisoLunes?: boolean;
  /** Último día que el plan deja ver y agendar (AAAA-MM-DD); null = toda la temporada. */
  agendaHasta?: string | null;
}

const ESTADOS = ["pendiente", "en_proceso", "completada"] as const;
const ETIQUETA_ESTADO: Record<Tarea["estado"], string> = {
  pendiente: "Marcar",
  en_proceso: "En proceso",
  completada: "Hecha",
};

const enlaceMes = (anio: number, mesIdx: number) => {
  const d = new Date(anio, mesIdx, 1);
  return `/calendario?mes=${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

const fechaLarga = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long" });

/**
 * Agenda en dos mitades: a la izquierda el mes, a la derecha lo que hay que
 * hacer. El calendario es el selector de fecha de todo lo demás: el día
 * elegido decide qué tareas se ven y dónde cae una sugerencia al agendarla.
 * En pantallas angostas las dos mitades se apilan.
 */
export function CalendarioView({ tareasMes, sugerencias, nombres, anio, mes, hoy, avisoLunes = false, agendaHasta = null }: Props) {
  const mesIdx = mes - 1;
  const [anioHoy, mesHoy, diaHoy] = hoy.split("-").map(Number);
  const esMesActual = anio === anioHoy && mes === mesHoy;

  const [dia, setDia] = useState(esMesActual ? diaHoy : 1);
  const [textoCustom, setTextoCustom] = useState("");
  const [ocupado, startTransition] = useTransition();
  const [tareas, setTareas] = useOptimistic(tareasMes);
  const sugeridas = useRef<HTMLElement>(null);

  // La persona vio las sugerencias del mes en curso: queda anotado para la
  // bitácora (las que no agende contarán como «vistas y no agendadas»).
  const anotarVistas = esMesActual && sugerencias.length > 0;
  useEffect(() => {
    if (anotarVistas) void registrarSugerenciasVistas({ anio, mes }).catch(() => {});
  }, [anio, mes, anotarVistas]);

  const fuera = (fecha: string) => agendaHasta !== null && fecha > agendaHasta;
  const sig = new Date(anio, mesIdx + 1, 1);
  const siguienteFuera = fuera(fechaISO(sig.getFullYear(), sig.getMonth(), 1));
  const hayDiasFuera = fuera(fechaISO(anio, mesIdx, new Date(anio, mesIdx + 1, 0).getDate()));
  const celdas = grillaDelMes(anio, mesIdx);
  const fechaSel = fechaISO(anio, mesIdx, dia);
  const delDia = tareas.filter((t) => t.fecha === fechaSel);
  const nombreMes = MESES[mesIdx].toLowerCase();

  /* Lo demás del mes que sigue sin hacer, agrupado por día. */
  const otrosDias = new Map<string, Tarea[]>();
  for (const t of tareas) {
    if (t.fecha === fechaSel || t.estado === "completada") continue;
    otrosDias.set(t.fecha, [...(otrosDias.get(t.fecha) ?? []), t]);
  }

  function avanzar(tarea: Tarea) {
    const siguiente = ESTADOS[(ESTADOS.indexOf(tarea.estado) + 1) % ESTADOS.length];
    startTransition(async () => {
      setTareas((prev) => prev.map((t) => (t.id === tarea.id ? { ...t, estado: siguiente } : t)));
      const r = await avanzarEstadoTarea(tarea.id, tarea.estado);
      if (r.error) toast.error(r.error);
    });
  }

  function eliminar(tarea: Tarea) {
    startTransition(async () => {
      setTareas((prev) => prev.filter((t) => t.id !== tarea.id));
      const r = await eliminarTarea(tarea.id);
      if (r.error) toast.error(r.error);
    });
  }

  function agregarCustom(e: React.FormEvent) {
    e.preventDefault();
    const texto = textoCustom.trim();
    if (!texto) return;
    startTransition(async () => {
      const r = await agregarTarea({ fecha: fechaSel, tipo: "personalizada", texto });
      if (r.error) {
        toast.error(r.error);
        return;
      }
      setTextoCustom("");
      toast.success("Tarea agregada.");
    });
  }

  function agendar(s: SugerenciaConNombre) {
    startTransition(async () => {
      const r = await agregarTarea({
        fecha: fechaSel,
        especie: s.dbKey,
        tipo: s.tipo,
        texto: s.descripcion,
        origenId: s.origenId,
      });
      if (r.error) {
        toast.error(r.error);
        return;
      }
      toast.success(`Agendada para el ${fechaLarga(fechaSel)}.`);
    });
  }

  const mostrarHuertos = new Set(sugerencias.map((s) => s.huerto)).size > 1;

  const claseFlecha = cn(buttonVariants({ variant: "ghost", size: "icon" }), "min-h-12 min-w-12");

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
      {avisoLunes ? (
        <AvisoLunes
          hoy={hoy}
          sugerencias={sugerencias.length}
          alVerSugeridas={() => {
            sugeridas.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            sugeridas.current?.focus({ preventScroll: true });
          }}
        />
      ) : null}
      {/* Mitad izquierda: el mes. Queda fija mientras la agenda se desplaza. */}
      <section aria-label={`Calendario de ${nombreMes} de ${anio}`} className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border bg-card p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <Link href={enlaceMes(anio, mesIdx - 1)} scroll={false} aria-label="Mes anterior" className={claseFlecha}>
              <ChevronLeft className="size-5" aria-hidden />
            </Link>
            <h2 className="font-heading text-lg font-semibold">
              {MESES[mesIdx]} {anio}
            </h2>
            {siguienteFuera ? (
              <span aria-disabled className={cn(claseFlecha, "pointer-events-none opacity-35")}>
                <ChevronRight className="size-5" aria-hidden />
              </span>
            ) : (
              <Link href={enlaceMes(anio, mesIdx + 1)} scroll={false} aria-label="Mes siguiente" className={claseFlecha}>
                <ChevronRight className="size-5" aria-hidden />
              </Link>
            )}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1">
            {DIAS_SEMANA_CORTA.map((d, i) => (
              <div key={`${d}-${i}`} aria-hidden className="pb-1 text-center text-[11px] font-medium uppercase text-muted-foreground">
                {d}
              </div>
            ))}
            {celdas.map((d, i) => {
              if (d === null) return <div key={`v-${i}`} className="h-12 lg:h-14" />;
              const suyas = tareas.filter((t) => t.fecha === fechaISO(anio, mesIdx, d));
              const esHoy = esMesActual && d === diaHoy;
              const esSel = d === dia;
              if (fuera(fechaISO(anio, mesIdx, d))) {
                return (
                  <div key={d} aria-hidden className="flex h-12 items-center justify-center rounded-lg text-sm text-muted-foreground/45 lg:h-14">
                    {d}
                  </div>
                );
              }
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={esSel}
                  aria-label={`${d} de ${nombreMes}${esHoy ? ", hoy" : ""}${suyas.length ? `, ${suyas.length} ${suyas.length === 1 ? "tarea" : "tareas"}` : ""}`}
                  onClick={() => setDia(d)}
                  className={cn(
                    "flex h-12 flex-col items-center justify-center rounded-lg border text-sm transition-colors lg:h-14",
                    esSel
                      ? "border-primary bg-primary/10 font-semibold text-primary"
                      : "border-transparent hover:border-muted hover:bg-muted",
                    esHoy && "ring-2 ring-primary/60",
                  )}
                >
                  <span>{d}</span>
                  <span className="mt-0.5 flex h-1.5 gap-0.5">
                    {suyas.slice(0, 3).map((t) => (
                      <span
                        key={t.id}
                        className={cn("size-1.5 rounded-full", t.estado === "completada" ? "bg-primary" : "bg-cosecha")}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>

          {hayDiasFuera && agendaHasta ? (
            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-3 text-[13px] text-muted-foreground">
              <Lock className="size-3.5 shrink-0" aria-hidden />
              <span>Tu plan muestra la agenda hasta el {fechaLarga(agendaHasta)}.</span>
              <span>La temporada completa está desde el plan Básico.</span>
              <AnotarmeFundador origen="agenda" variante="outline" />
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t pt-3 text-[12px] text-muted-foreground">
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-cosecha" aria-hidden /> Pendiente
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden /> Hecha
              </span>
            </span>
            {esMesActual ? (
              dia !== diaHoy ? (
                <button type="button" className="font-medium text-foreground underline underline-offset-4" onClick={() => setDia(diaHoy)}>
                  Volver a hoy
                </button>
              ) : null
            ) : (
              <Link href="/calendario" scroll={false} className="font-medium text-foreground underline underline-offset-4">
                Volver a hoy
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Mitad derecha: qué hacer. */}
      <div className="flex min-w-0 flex-col gap-6">
        <section aria-labelledby="ag-dia" className="flex flex-col gap-3">
          <div>
            <h2 id="ag-dia" className="font-heading text-lg font-semibold first-letter:uppercase">
              {fechaLarga(fechaSel)}
            </h2>
            <p className="text-[13px] text-muted-foreground">
              {fechaSel === hoy ? "Hoy · " : ""}
              {delDia.length === 0
                ? "Nada agendado"
                : `${delDia.filter((t) => t.estado === "completada").length} de ${delDia.length} ${delDia.length === 1 ? "hecha" : "hechas"}`}
            </p>
          </div>

          {delDia.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {delDia.map((t) => (
                <li
                  key={t.id}
                  className={cn("flex items-start justify-between gap-2 rounded-2xl border bg-card py-2 pr-1.5 pl-4", t.estado === "completada" && "opacity-60")}
                >
                  <div className="flex min-w-0 flex-col gap-1 py-1.5">
                    <Etiqueta tipo={t.tipo} especie={t.especie ? (nombres[t.especie] ?? t.especie) : null} />
                    <p className={cn("text-sm leading-relaxed", t.estado === "completada" && "line-through")}>{t.texto}</p>
                  </div>
                  <div className="flex shrink-0 items-center">
                    <Button
                      type="button"
                      variant={t.estado === "completada" ? "ghost" : "outline"}
                      size="sm"
                      className="min-h-11"
                      onClick={() => avanzar(t)}
                    >
                      {t.estado === "completada" ? <Check data-icon="inline-start" /> : null}
                      {ETIQUETA_ESTADO[t.estado]}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Borrar tarea"
                      className="min-h-11 min-w-11 text-muted-foreground hover:text-destructive"
                      onClick={() => eliminar(t)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}

          <form onSubmit={agregarCustom} className="flex items-end gap-2">
            <div className="flex flex-1 flex-col gap-1">
              <Label htmlFor="tarea-custom" className="text-xs">
                Agregar una tarea propia a este día
              </Label>
              <Input
                id="tarea-custom"
                value={textoCustom}
                onChange={(e) => setTextoCustom(e.target.value)}
                placeholder="Ej: Airear compost"
                className="min-h-11"
              />
            </div>
            <Button type="submit" size="icon" aria-label="Agregar tarea" className="min-h-11 min-w-11 shrink-0" disabled={ocupado}>
              <Plus className="size-4" aria-hidden />
            </Button>
          </form>
        </section>

        <section ref={sugeridas} tabIndex={-1} aria-labelledby="ag-sug" className="flex scroll-mt-24 flex-col gap-3 outline-none">
          <div>
            <h2 id="ag-sug" className="font-heading text-lg font-semibold">
              Sugeridas para {nombreMes}
            </h2>
            <p className="text-[13px] text-muted-foreground">
              Según los árboles de cada huerto, su tamaño y la zona donde están. Se agendan en el día que tengas elegido en el calendario.
            </p>
          </div>
          {sugerencias.length === 0 ? (
            <p className="rounded-2xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
              No hay tareas sugeridas este mes. Pon tus árboles en el mapa de Mi huerto para recibir
              recomendaciones de riego, nutrición y sanidad.
            </p>
          ) : (
            porHuerto(sugerencias).map(([huerto, grupos]) => (
              <div key={huerto ?? "sin-huerto"} className="flex flex-col gap-2">
                {mostrarHuertos ? (
                  <h3 className="pt-1 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase">
                    {huerto ?? "Sin huerto asignado"}
                  </h3>
                ) : null}
                <ul className="flex flex-col gap-2">
                  {grupos.map((g) => (
                    <li key={g[0].origenId} className="rounded-2xl border bg-card">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-4 pt-3 pb-2">
                        <p className="text-[15px] font-semibold">
                          {g[0].especieNombre}{" "}
                          <span className="text-[13px] font-normal text-muted-foreground">
                            · {g[0].arboles} {g[0].arboles === 1 ? "árbol" : "árboles"}
                          </span>
                        </p>
                        {g[0].etapa || g[0].lugar ? (
                          <p className="text-[12px] text-muted-foreground">
                            {[g[0].etapa ? `En ${g[0].etapa.toLowerCase()}` : null, g[0].lugar ? `según ${g[0].lugar}` : null]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        ) : null}
                      </div>
                      <ul>
                        {g.map((s) => {
                          const yaEnElMes = tareas.filter((t) => t.origenId === s.origenId);
                          const enEsteDia = yaEnElMes.some((t) => t.fecha === fechaSel);
                          const dias = [...new Set(yaEnElMes.map((t) => Number(t.fecha.slice(8))))].sort((a, b) => a - b);
                          return (
                            <li key={s.origenId} className="flex items-center gap-3 border-t px-4 py-2.5">
                              <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[12px] font-semibold text-primary">
                                    {ETIQUETA_TIPO[s.tipo]}
                                  </span>
                                  {s.estimado ? <span className="text-[12px] text-muted-foreground">Estimado</span> : null}
                                  {dias.length > 0 ? (
                                    <span className="text-[12px] text-muted-foreground">
                                      Agendada el {dias.join(", ")}
                                    </span>
                                  ) : null}
                                </div>
                                <p className="text-sm leading-relaxed">{s.descripcion}</p>
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                className="min-h-11 shrink-0"
                                variant={enEsteDia ? "secondary" : "outline"}
                                disabled={enEsteDia || ocupado}
                                aria-label={`Agendar ${ETIQUETA_TIPO[s.tipo].toLowerCase()} de ${s.especieNombre} el ${fechaLarga(fechaSel)}`}
                                onClick={() => agendar(s)}
                              >
                                {enEsteDia ? <Check data-icon="inline-start" /> : <CalendarPlus data-icon="inline-start" />}
                                {enEsteDia ? "Agendada" : `El ${dia}`}
                              </Button>
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
          {sugerencias.some((s) => s.estimado) ? (
            <p className="text-[12px] text-pretty text-muted-foreground">
              «Estimado»: el riego se calculó para un árbol adulto de copa media.{" "}
              <Link href="/huerto" className="font-medium text-foreground underline underline-offset-4">
                Registra la copa y la edad de tus árboles
              </Link>{" "}
              para afinarlo.
            </p>
          ) : null}
        </section>

        {otrosDias.size > 0 ? (
          <section aria-labelledby="ag-mes" className="flex flex-col gap-3">
            <h2 id="ag-mes" className="font-heading text-lg font-semibold">
              Pendiente en el resto de {nombreMes}
            </h2>
            <ul className="flex flex-col gap-2">
              {[...otrosDias.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([fecha, lista]) => (
                <li key={fecha}>
                  <button
                    type="button"
                    onClick={() => setDia(Number(fecha.slice(8)))}
                    className="flex w-full flex-col gap-1.5 rounded-2xl border bg-card px-4 py-3 text-left transition-colors hover:bg-muted"
                  >
                    <span className={cn("text-[13px] font-semibold first-letter:uppercase", fecha < hoy && "text-destructive")}>
                      {fechaLarga(fecha)}
                      {fecha < hoy ? " · atrasada" : ""}
                    </span>
                    {lista.map((t) => (
                      <span key={t.id} className="text-sm leading-relaxed text-muted-foreground">
                        <span className="font-medium text-foreground">{ETIQUETA_TIPO[t.tipo]}</span>
                        {t.especie ? ` · ${nombres[t.especie] ?? t.especie}` : ""}: {t.texto}
                      </span>
                    ))}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}

/** Sugerencias agrupadas por huerto y, dentro, por especie (en el orden en que llegan). */
function porHuerto(sugerencias: SugerenciaConNombre[]): [string | null, SugerenciaConNombre[][]][] {
  const huertos = new Map<string | null, Map<string, SugerenciaConNombre[]>>();
  for (const s of sugerencias) {
    const especies = huertos.get(s.huerto) ?? new Map<string, SugerenciaConNombre[]>();
    especies.set(s.dbKey, [...(especies.get(s.dbKey) ?? []), s]);
    huertos.set(s.huerto, especies);
  }
  return [...huertos.entries()].map(([huerto, especies]) => [huerto, [...especies.values()]]);
}

function Etiqueta({ tipo, especie }: { tipo: TipoTarea; especie: string | null }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[12px] font-semibold text-primary">{ETIQUETA_TIPO[tipo]}</span>
      {especie ? <span className="text-[13px] text-muted-foreground">{especie}</span> : null}
    </div>
  );
}
