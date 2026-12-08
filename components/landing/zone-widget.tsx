"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Droplets, Lock, Scissors, Search, Sprout } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { MESES, regiones, ZONAS, ZONAS_EXTRA } from "@/lib/landing/zonas";
import {
  esRegionExploracionLibre,
  puedeExplorarRegion,
} from "@/lib/payments/plans";
import { cn } from "@/lib/utils";

const ACCION_ICON = {
  Podar: Scissors,
  Regar: Droplets,
  Fertilizar: Sprout,
} as const;

// Segmento de la píldora: etiqueta pequeña arriba, valor abajo (Airbnb).
const SEGMENTO =
  "h-auto w-full rounded-full border-0 bg-transparent py-2.5 pr-4 pl-5 text-left shadow-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/40 data-popup-open:bg-muted dark:bg-transparent disabled:opacity-100 disabled:hover:bg-transparent";

export function ZoneWidget({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  const [regionName, setRegionName] = useState<string | null>(null);
  const [comunaName, setComunaName] = useState<string | null>(null);
  const [abierto, setAbierto] = useState<"region" | "comuna" | null>(null);
  const resultadoRef = useRef<HTMLDivElement>(null);

  const region = regionName ? regiones().find((r) => r.nombre === regionName) ?? null : null;
  const regionBloqueada = region ? !puedeExplorarRegion(region.nombre, { isAuthenticated }) : false;
  const comuna =
    region && !regionBloqueada && comunaName
      ? region.comunas.find((c) => c.nombre === comunaName) ?? null
      : null;

  const mes = useMemo(() => new Date().getMonth(), []);
  const tareas = comuna ? ZONAS[comuna.zona]?.[mes] ?? [] : [];
  const zonaExtra = comuna ? ZONAS_EXTRA[comuna.zona] ?? [] : [];

  function handleRegionChange(value: string | null) {
    if (value === null) return;
    setRegionName(value);
    setComunaName(null);
  }

  // El botón verde guía al siguiente paso que falta y, completo, lleva al
  // resultado (que ya se calcula al elegir la comuna).
  function buscar() {
    if (!region) return setAbierto("region");
    if (regionBloqueada || comuna) {
      resultadoRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      resultadoRef.current?.focus({ preventScroll: true });
      return;
    }
    setAbierto("comuna");
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label="Busca tu comuna"
        className="grid grid-cols-1 rounded-[28px] border border-border bg-background p-1.5 shadow-[0_0_0_1px_rgb(0_0_0/0.02),0_2px_6px_rgb(0_0_0/0.04),0_4px_8px_rgb(0_0_0/0.08)] sm:grid-cols-[1fr_auto_1fr_auto] sm:items-center sm:rounded-full dark:shadow-none"
      >
        <Select
          value={regionName}
          onValueChange={handleRegionChange}
          open={abierto === "region"}
          onOpenChange={(o) => setAbierto(o ? "region" : null)}
        >
          <SelectTrigger className={SEGMENTO} aria-label="Región">
            <span className="flex min-w-0 flex-col items-start gap-0.5">
              <span className="text-[12px] font-semibold text-foreground">Región</span>
              <SelectValue placeholder="¿Dónde está tu huerto?" className="text-[15px] text-muted-foreground data-[placeholder]:text-muted-foreground [&:not([data-placeholder])]:text-foreground" />
            </span>
          </SelectTrigger>
          <SelectContent>
            {regiones().map((r) => {
              // Se mantiene seleccionable a propósito: elegir una bloqueada
              // muestra la tarjeta con CTA a login/registro (patrón /explorar).
              const libre = esRegionExploracionLibre(r.nombre) || isAuthenticated;
              return (
                <SelectItem key={r.nombre} value={r.nombre}>
                  <span className="flex items-center gap-1.5">
                    {r.nombre}
                    {!libre ? (
                      <Lock className="size-3 text-muted-foreground" aria-label="Requiere cuenta" />
                    ) : null}
                  </span>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>

        <span className="mx-5 h-px bg-border sm:mx-0 sm:h-8 sm:w-px" aria-hidden />

        <Select
          value={comunaName}
          onValueChange={(v) => {
            if (v !== null) setComunaName(v);
          }}
          disabled={!region || regionBloqueada}
          open={abierto === "comuna"}
          onOpenChange={(o) => setAbierto(o ? "comuna" : null)}
        >
          <SelectTrigger className={SEGMENTO} aria-label="Comuna">
            <span className="flex min-w-0 flex-col items-start gap-0.5">
              <span className="text-[12px] font-semibold text-foreground">Comuna</span>
              <SelectValue
                placeholder={regionBloqueada ? "Necesitas cuenta" : region ? "Elige tu comuna" : "Primero la región"}
                className="text-[15px] text-muted-foreground [&:not([data-placeholder])]:text-foreground"
              />
            </span>
          </SelectTrigger>
          <SelectContent>
            {region?.comunas.map((c) => (
              <SelectItem key={c.nombre} value={c.nombre}>
                {c.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="button"
          size="lg"
          onClick={buscar}
          className="mt-1 w-full sm:mt-0 sm:ml-1 sm:w-auto sm:px-5"
        >
          <Search data-icon="inline-start" />
          Ver mi semana
        </Button>
      </div>

      <div aria-live="polite" ref={resultadoRef} tabIndex={-1} className="scroll-mt-24 outline-none">
        {regionBloqueada && region ? (
          <div className="flex flex-col gap-4 rounded-3xl bg-stage p-5 sm:p-6">
            <p className="flex items-start gap-2.5 text-[15px] font-semibold">
              <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
              {region.nombre} se ve con cuenta gratis
            </p>
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              Sin cuenta puedes probar Metropolitana, Ñuble y O&rsquo;Higgins. Con cuenta gratis se abren las 16 regiones.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button render={<Link href="/registro?next=/" />}>
                Crear cuenta gratis
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button variant="outline" render={<Link href="/login?next=/" />}>
                Ya tengo cuenta
              </Button>
            </div>
          </div>
        ) : comuna ? (
          <div className="overflow-hidden rounded-3xl bg-stage">
            <div className="flex items-end justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-muted-foreground">Tu semana en</p>
                <p className="truncate text-xl font-semibold tracking-tight">{comuna.nombre}</p>
                <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
                  {comuna.zona}
                  {zonaExtra.length > 0 ? ` · ${zonaExtra.join(" · ")}` : null}
                </p>
              </div>
              <p className="display shrink-0 text-[2.5rem] text-primary">{MESES[mes].slice(0, 3)}</p>
            </div>

            {tareas.length > 0 ? (
              <ul className="mt-4 divide-y divide-border border-t border-border">
                {tareas.map((tarea, i) => {
                  const Icon = ACCION_ICON[tarea.accion];
                  return (
                    <li key={i} className="flex items-start gap-3.5 px-5 py-4 sm:px-6">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-ink-foreground">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="text-[15px] leading-snug">
                        <span className="font-semibold">{tarea.accion}.</span>{" "}
                        <span className="text-foreground/80">{tarea.detalle}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-4 border-t border-border px-5 py-4 text-[15px] text-foreground/80 sm:px-6">
                Pausa invernal: prepara el compost y planifica la primavera.
              </p>
            )}
            <div className="border-t border-border px-5 py-4 sm:px-6">
              <Link href="/registro" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-primary hover:underline">
                Recibe esto cada semana para tus árboles
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        ) : (
          <p className={cn("flex items-center gap-2 px-1 text-[13px] text-muted-foreground")}>
            {isAuthenticated ? (
              "Elige región y comuna para ver qué toca esta semana."
            ) : (
              <>
                <Lock className="size-3.5 shrink-0" aria-hidden />
                Pruébalo sin cuenta en Metropolitana, Ñuble u O&rsquo;Higgins.
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
