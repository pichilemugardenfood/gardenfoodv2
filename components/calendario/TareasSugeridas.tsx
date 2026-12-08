"use client";

import { useState, useTransition } from "react";
import { CalendarPlus, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ETIQUETA_TIPO } from "@/components/huerto/TareasDelDia";
import { agregarTarea } from "@/lib/huerto/actions";
import type { Sugerencia } from "@/components/calendario/CalendarioView";

export type SugerenciaConNombre = Sugerencia & { especieNombre: string };

/**
 * Agenda › Tareas sugeridas: lo que la app recomienda hacer este mes según
 * las especies del huerto. Un toque y queda agendado en el calendario.
 */
export function TareasSugeridas({
  sugerencias,
  hoy,
  yaAgendadas,
}: {
  sugerencias: SugerenciaConNombre[];
  /** AAAA-MM-DD en hora de Chile. */
  hoy: string;
  /** `origenId` de las tareas ya agendadas este mes. */
  yaAgendadas: string[];
}) {
  const [agendadas, setAgendadas] = useState(() => new Set(yaAgendadas));
  const [fechas, setFechas] = useState<Record<string, string>>({});
  const [pendiente, startTransition] = useTransition();

  function agendar(s: SugerenciaConNombre) {
    const origenId = `${s.dbKey}-${s.tipo}`;
    const fecha = fechas[origenId] ?? hoy;
    startTransition(async () => {
      const r = await agregarTarea({ fecha, especie: s.dbKey, tipo: s.tipo, texto: s.descripcion, origenId });
      if (r.error) {
        toast.error(r.error);
        return;
      }
      setAgendadas((prev) => new Set(prev).add(origenId));
      toast.success("Agendada en tu calendario.");
    });
  }

  if (sugerencias.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
        No hay tareas sugeridas este mes. Agrega especies a tu huerto para recibir recomendaciones de riego, poda,
        nutrición y sanidad.
      </p>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {sugerencias.map((s, i) => {
        const origenId = `${s.dbKey}-${s.tipo}`;
        const hecha = agendadas.has(origenId);
        return (
          <li key={`${origenId}-${i}`} className="flex flex-col gap-3 rounded-2xl border bg-card p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[12px] font-semibold text-primary">
                {ETIQUETA_TIPO[s.tipo]}
              </span>
              <span className="text-[13px] text-muted-foreground">{s.especieNombre}</span>
            </div>
            <p className="text-sm leading-relaxed">{s.descripcion}</p>
            <div className="mt-auto flex items-end gap-2">
              <label className="flex flex-1 flex-col gap-1 text-[12px] text-muted-foreground">
                Fecha
                <Input
                  type="date"
                  value={fechas[origenId] ?? hoy}
                  min={hoy}
                  disabled={hecha}
                  onChange={(e) => setFechas((f) => ({ ...f, [origenId]: e.target.value }))}
                  className="min-h-11"
                />
              </label>
              <Button
                type="button"
                className="min-h-11 shrink-0"
                variant={hecha ? "secondary" : "default"}
                disabled={hecha || pendiente}
                onClick={() => agendar(s)}
              >
                {hecha ? <Check data-icon="inline-start" /> : <CalendarPlus data-icon="inline-start" />}
                {hecha ? "Agendada" : "Agendar"}
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
