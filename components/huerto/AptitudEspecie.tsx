"use client";

import { AlertTriangle, Ban } from "lucide-react";

import { getEspeciePorDbKey } from "@/lib/agronomy";
import type { AptitudEspecie } from "@/lib/agronomy/aptitud";
import { cn } from "@/lib/utils";

/**
 * Texto de una especie dentro de un selector, con su aptitud para la zona.
 * Las «no aptas» van deshabilitadas en el `SelectItem` (eso lo decide quien
 * lo usa); acá solo se dice por qué.
 */
export function EtiquetaEspecieAptitud({
  nombre,
  aptitud,
  sufijo,
}: {
  nombre: string;
  aptitud: AptitudEspecie;
  sufijo?: string;
}) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5 whitespace-normal text-left">
      <span className="flex items-center gap-1.5">
        <span className={cn(aptitud.bloqueada && "text-muted-foreground line-through decoration-muted-foreground/50")}>
          {nombre}
          {sufijo ? ` ${sufijo}` : ""}
        </span>
        {aptitud.bloqueada ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-destructive/10 px-1.5 py-0.5 text-[10px] font-semibold text-destructive">
            <Ban className="size-3" aria-hidden /> No apta en tu zona
          </span>
        ) : aptitud.estado === "riesgo" ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400">
            <AlertTriangle className="size-3" aria-hidden /> Con riesgo
          </span>
        ) : null}
      </span>
      {(aptitud.bloqueada || aptitud.estado === "riesgo") && aptitud.razon ? (
        <span className="text-[11px] leading-snug text-muted-foreground">{aptitud.razon}</span>
      ) : null}
    </span>
  );
}

/** Aviso bajo el selector cuando la especie elegida está en «riesgo». */
export function AvisoRiesgoEspecie({ dbKey, aptitud }: { dbKey: string | null; aptitud: AptitudEspecie | null }) {
  if (!dbKey || !aptitud || aptitud.estado !== "riesgo") return null;
  const nombre = getEspeciePorDbKey(dbKey)?.nombre ?? dbKey;
  return (
    <p role="status" className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
      <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>
        <strong>{nombre} tiene riesgo en tu zona.</strong>
        {aptitud.razon ? ` ${aptitud.razon}.` : ""} Puedes plantarlo, pero considera una especie más apta.
      </span>
    </p>
  );
}

/**
 * Aviso del lienzo (satélite, 2D y 3D) cuando hay árboles ya plantados de
 * especies no aptas: datos antiguos o una comuna que cambió después.
 */
export function AvisoArbolesNoAptos({
  especies,
  aptitud,
  comuna,
}: {
  /** `especie` de cada árbol visible (uno por árbol). */
  especies: string[];
  aptitud: (dbKey: string) => AptitudEspecie;
  comuna: string | null;
}) {
  const noAptas = new Map<string, number>();
  for (const e of especies) {
    if (aptitud(e).bloqueada) noAptas.set(e, (noAptas.get(e) ?? 0) + 1);
  }
  if (noAptas.size === 0) return null;
  const total = [...noAptas.values()].reduce((a, b) => a + b, 0);
  const nombres = [...noAptas.keys()].map((k) => getEspeciePorDbKey(k)?.nombre ?? k);
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm">
      <Ban className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
      <div className="flex flex-col gap-0.5">
        <p className="font-semibold">
          {total} {total === 1 ? "árbol es de una especie no apta" : "árboles son de especies no aptas"} para
          {comuna ? ` ${comuna}` : " tu zona"}
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {nombres.join(", ")}: no se recomiendan en la zona agroclimática de este huerto y no se pueden agregar
          más aquí. Los que ya están se mantienen; revisa su ficha antes de invertir en ellos.
        </p>
      </div>
    </div>
  );
}
