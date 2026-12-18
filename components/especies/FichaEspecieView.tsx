"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Droplets, Leaf, Bug, Scissors, CalendarDays, Sprout, Info, Lightbulb, Flower2, MapPinned, ChevronDown, ChevronUp, Eye, Lock, Layers, Ban } from "lucide-react";
import { SueloForm } from "@/components/perfil/SueloForm";
import { AnotarmeFundador } from "@/components/planes/AnotarmeFundador";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { NutricionGuia } from "@/components/especies/NutricionGuia";
import { useMemo } from "react";
import { usePerfilZona, zonaDeComuna } from "@/hooks/usePerfilZona";
import { useTrackedView } from "@/hooks/useTrackedView";
import { cn } from "@/lib/utils";
import { type FichaEspecie, type Especie, getFenologia, getConsejos, getMacrozona, getEspeciePorDbKey } from "@/lib/agronomy";
import { evaluarEspecieEnZona, textoZonasRecomendadas } from "@/lib/agronomy/aptitud";
import { useRazonesComuna } from "@/hooks/useRazonesComuna";
import { construirLineaVida, esSiempreverde } from "@/lib/agronomy/lineaVida";
import { LineaVidaArbol } from "@/components/fenologia/LineaVidaArbol";
import { numeroDe, tipoFoto } from "@/lib/landing/catalogo";
import { TiraMeses } from "@/components/marca/TiraMeses";
import { tiraDeEspecie } from "@/lib/landing/tira";
import { indicePorComuna, indicePorZona, type ComunaCatalogo, type ZonaCatalogo } from "@/lib/agronomy/catalogo";
import type { SueloId, ZonaRiegoId } from "@/lib/riego/datos";
import { obtenerRiegoBase, riegoBaseEnMemoria } from "@/lib/riego/client-cache";
import { Skeleton } from "@/components/ui/skeleton";
import { calcularRiego } from "@/lib/riego/calc";
import type { RiegoBasePayload } from "@/lib/riego/actions";

/** `?huerto=` de la URL: la ficha abierta desde las recomendaciones de un huerto. */
function leerHuertoDeUrl(): string | null {
  return new URLSearchParams(window.location.search).get("huerto");
}
const sinSuscripcion = () => () => {};

type TabId = "calendario" | "riego" | "nutricion" | "sanidad" | "poda" | "cosecha" | "fenologia" | "consejos" | "info";

const TABS: { id: TabId; l: string; icon: typeof CalendarDays; desc: string }[] = [
  { id: "calendario", l: "Calendario", icon: CalendarDays, desc: "12 meses" },
  { id: "riego", l: "Riego", icon: Droplets, desc: "Etapas" },
  { id: "nutricion", l: "Nutrición", icon: Leaf, desc: "Por mes" },
  { id: "sanidad", l: "Sanidad", icon: Bug, desc: "Plagas" },
  { id: "poda", l: "Poda", icon: Scissors, desc: "Técnica" },
  { id: "cosecha", l: "Cosecha", icon: Sprout, desc: "Cosecha" },
  { id: "fenologia", l: "Fenología", icon: Flower2, desc: "Zona" },
  { id: "consejos", l: "Consejos", icon: Lightbulb, desc: "Tips" },
  { id: "info", l: "Info", icon: Info, desc: "Ficha" },
];

function CurvaDemandaHidrica({ puntos, especieNombre }: { puntos: { mes: string; etapa: string; litros: number; detalle: string }[]; especieNombre: string }) {
  const config = { litros: { label: "Litros por riego", color: "var(--primary)" } } as const;
  const max = Math.max(10, ...puntos.map((p) => p.litros));

  return (
    <Card className="overflow-hidden rounded-2xl border-primary/20">
      <CardHeader className="gap-1 pb-2">
        <div className="flex items-center gap-2">
          <Badge className="gap-1 rounded-full"><Droplets className="size-3" /> Curva de demanda hídrica</Badge>
          <span className="text-xs text-muted-foreground">{especieNombre}</span>
        </div>
        <CardTitle className="text-base leading-tight">Litros por árbol por riego — Base GARDENFOOD mes a mes</CardTitle>
        <CardDescription className="text-xs">Valores de la Base de Datos Técnica, ajustados a tu suelo y a la edad. En reposo casi no pide agua; el pico está en crecimiento y maduración.</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Sin label rotado en el eje Y: el CardTitle ya dice "Litros por árbol
            por riego" y en móvil ese texto roba ~100 px de ancho útil y
            empuja los 12 meses del eje X a solaparse. */}
        <ChartContainer config={config} className="h-[240px] w-full sm:h-[280px]">
          <LineChart data={puntos} margin={{ left: 4, right: 12, top: 24, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            {/* minTickGap + preserveStartEnd: Recharts descarta meses si no
                caben. Con interval={0} los 12 se forzaban siempre y en móvil
                (390 px) se pisaban entre sí. */}
            <XAxis dataKey="mes" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} interval="preserveStartEnd" minTickGap={6} />
            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} width={34} domain={[0, Math.ceil(max * 1.15)]} />
            <ChartTooltip content={<ChartTooltipContent labelKey="etapa" />} />
            <Line type="monotone" dataKey="litros" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4, fill: "white", stroke: "var(--primary)", strokeWidth: 2 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

/**
 * La descripción trae "Zonas recomendadas" como texto libre del Excel, que en
 * varios casos contradecía la matriz que bloquea y recomienda. Se reemplaza por
 * el texto escrito desde esa misma matriz.
 */
function descConZonas(dbKey: string | null, desc: Record<string, string>): Record<string, string> {
  const texto = dbKey ? textoZonasRecomendadas(dbKey) : null;
  if (!texto || !("Zonas recomendadas" in desc)) return desc;
  return { ...desc, "Zonas recomendadas": texto };
}

function Descripcion({ desc }: { desc: Record<string, string> }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {Object.entries(desc).map(([k, v]) => (
        <div key={k} className="rounded-xl border bg-card px-3 py-2.5">
          <dt className="text-[12px] font-semibold text-muted-foreground">{k}</dt>
          <dd className="mt-1 text-sm leading-relaxed text-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function TabCalendario({ cal }: { cal: FichaEspecie["cal"] }) {
  const mesActual = new Date().getMonth();
  const [showAll, setShowAll] = useState(false);
  const actual = cal[mesActual];
  const resto = cal.filter((_, i) => i !== mesActual);

  return (
    <div className="flex flex-col gap-4">
      {/* Este mes: lo que toca ahora, en filas de la misma medida. */}
      <section className="overflow-hidden rounded-3xl bg-stage" aria-label={`Este mes: ${actual.mes}`}>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 px-5 pt-5 sm:px-6 sm:pt-6">
          <p className="display text-[2.75rem] text-primary sm:text-6xl">{actual.mes}</p>
          <p className="pb-1 text-[15px] text-muted-foreground">{actual.etapa}</p>
        </div>
        <dl className="mt-4 grid border-t border-border sm:grid-cols-2 lg:grid-cols-4">
          {[
            { k: "Riego", v: actual.riego, icon: Droplets },
            { k: "Nutrición", v: actual.nutr, icon: Leaf },
            { k: "Sanidad", v: actual.san, icon: Bug },
            { k: "Atención", v: actual.alerta, icon: Info },
          ].map((item) => (
            <div key={item.k} className="flex gap-3 border-b border-border px-5 py-4 sm:px-6 lg:border-r lg:border-b-0 lg:last:border-r-0">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-ink-foreground">
                <item.icon className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <dt className="text-[13px] text-muted-foreground">{item.k}</dt>
                <dd className="mt-0.5 text-[15px] leading-snug font-medium">{item.v}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      {/* resto con botón */}
      {!showAll ? (
        <Button variant="outline" className="w-full rounded-xl" onClick={() => setShowAll(true)}>
          <Eye data-icon="inline-start" /> Ver los otros 11 meses
          <ChevronDown data-icon="inline-end" />
        </Button>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {resto.map((c) => (
              <div key={c.mes} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{c.mes}</span>
                  <Badge variant="outline" className="rounded-full text-[11px]">{c.etapa}</Badge>
                </div>
                <Separator />
                <ul className="flex flex-col gap-1.5 text-sm">
                  <li><span className="font-medium">Riego:</span> <span className="text-muted-foreground">{c.riego}</span></li>
                  <li><span className="font-medium">Nutrición:</span> <span className="text-muted-foreground">{c.nutr}</span></li>
                  <li><span className="font-medium">Sanidad:</span> <span className="text-muted-foreground">{c.san}</span></li>
                  <li className="rounded-lg bg-muted px-2 py-1 text-xs"><span className="font-medium">Alerta:</span> {c.alerta}</li>
                </ul>
              </div>
            ))}
          </div>
          <Button variant="ghost" className="w-full rounded-xl" onClick={() => setShowAll(false)}>
            Mostrar solo mes actual <ChevronUp data-icon="inline-end" />
          </Button>
        </>
      )}
    </div>
  );
}

const MESES_LARGOS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"] as const;

/**
 * Riego con una pestaña anidada «Tipo de suelo». El suelo vivía en /perfil,
 * lejos de donde se nota su efecto; aquí se cambia con un toque y los litros
 * y la frecuencia se recalculan a la vista. Se guarda igual en el perfil, así
 * que aplica a todas las especies.
 */
function TabRiego({
  conSesion,
  onCambiarSuelo,
  ...props
}: {
  dbKey: string;
  especieNombre: string;
  sueloId: SueloId | null;
  zonaRiegoId: ZonaRiegoId;
  conSesion: boolean;
  onCambiarSuelo: (id: SueloId) => void;
}) {
  const [vista, setVista] = useState<"riego" | "suelo">("riego");
  return (
    <Tabs value={vista} onValueChange={(v) => setVista(v as "riego" | "suelo")} className="w-full min-w-0 gap-4">
      <TabsList variant="line" className="w-full justify-start">
        <TabsTrigger value="riego" className="gap-1.5">
          <Droplets className="size-4" /> Riego por mes
        </TabsTrigger>
        <TabsTrigger value="suelo" className="gap-1.5">
          <Layers className="size-4" /> Tipo de suelo
        </TabsTrigger>
      </TabsList>
      {/* keepMounted: cambiar entre "Riego por mes" y "Tipo de suelo" no
          desmonta la otra vista, así no vuelve a pasar por su estado de carga
          (y el modal no salta) cada vez que se alterna. */}
      <TabsContent value="riego" keepMounted>
        <CalculoRiego {...props} onVerSuelo={() => setVista("suelo")} />
      </TabsContent>
      <TabsContent value="suelo" keepMounted className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          Se mide una vez por terreno con el test de la cinta y se aplica a todos tus riegos (litros y frecuencia), en
          todas las especies.
        </p>
        {conSesion ? (
          <SueloForm
            onGuardado={(id) => {
              onCambiarSuelo(id);
              setVista("riego");
            }}
          />
        ) : (
          <p className="rounded-xl border border-dashed px-4 py-3 text-sm">
            <Link href="/login" className="font-medium underline underline-offset-2">Inicia sesión</Link> para guardar tu
            tipo de suelo.
          </p>
        )}
      </TabsContent>
    </Tabs>
  );
}

function CalculoRiego({ dbKey, especieNombre, sueloId, zonaRiegoId, onVerSuelo }: { dbKey: string; especieNombre: string; sueloId: SueloId | null; zonaRiegoId: ZonaRiegoId; onVerSuelo: () => void }) {
  // Si la base ya está en memoria se usa desde el primer render: sin esto,
  // volver a la pestaña pintaba "Cargando…" un frame y el layout saltaba.
  const [base, setBase] = useState<RiegoBasePayload | null>(() => riegoBaseEnMemoria(dbKey));
  const [baseKey, setBaseKey] = useState<string | null>(() => (riegoBaseEnMemoria(dbKey) ? dbKey : null));
  const [error, setError] = useState(false);
  const mesActual = new Date().getMonth() + 1;

  useEffect(() => {
    let active = true;
    obtenerRiegoBase(dbKey)
      .then((b) => {
        if (!active) return;
        if (!b) setError(true);
        else {
          setBase(b);
          setBaseKey(dbKey);
        }
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [dbKey]);

  const cargando = baseKey !== dbKey;

  // Edad estándar: adulto (factor 1,0). El usuario la cambia y todo se recalcula.
  const [edadN, setEdadN] = useState<number>(4);
  // Los 12 meses no salen de golpe: primero el actual y el siguiente.
  const [showAll, setShowAll] = useState(false);

  // El riego se calcula con el motor (`lib/riego/calc.ts`), no con una copia de
  // la fórmula. Antes esta vista reimplementaba el cálculo y se diferenciaba
  // del resto de la app en 38 de 72 combinaciones: no aplicaba la humedad, ni
  // el volumen de mantenimiento en reposo, ni el desfase de la zona de riego.
  // Ver tests/ficha-riego-paridad.test.ts.
  //
  // Los datos faltantes se dicen, no se asumen: antes había cuatro `?? 1` que
  // sustituían un factor ausente por el promedio y lo pintaban como real.
  const suelo = base?.suelos.find((t) => t.clave === (sueloId ?? "M"));
  const edad = base?.edades.find((e) => e.n === edadN);
  const zonaClave = zonaRiegoId;
  const zonaRiego = base?.zonas.find((z) => z.clave === zonaClave);

  const faltaSuelo = !base || !suelo;
  const faltaEdad = !base || !edad;
  const faltaZona = !base || !zonaRiego;

  const filas = !faltaSuelo && !faltaEdad && !faltaZona
    ? (base!.mensual ?? []).map((m) => {
        const r = calcularRiego(
          {
            dbKey,
            mes: m.mes,
            zonaRiego: zonaClave,
            suelo: suelo!.clave as SueloId,
            edadN,
            copaM: base!.especie?.copaRefM ?? 2,
            // La ficha no ofrece selector de humedad: asume punto de riego.
            humedad: 2,
          },
          base!,
        );
        // El motor devuelve null solo si falta la base, ya descartada arriba.
        return r ? { ...m, ...r, mantencionEnReposo: m.reposo === 1 } : null;
      }).filter((f): f is NonNullable<typeof f> => f !== null)
    : [];

  if (error) {
    return <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">No se pudo cargar la base de riego de esta especie. Revisa tu conexión e intenta de nuevo.</p>;
  }
  if (!base || cargando) {
    return <CalculoRiegoSkeleton />;
  }
  if (faltaSuelo || faltaEdad || faltaZona) {
    const faltan = [
      faltaSuelo ? "la textura del suelo" : null,
      faltaEdad ? "el tramo de edad" : null,
      faltaZona ? "la zona de riego de tu comuna" : null,
    ].filter(Boolean).join(", ");
    return (
      <p className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">
        No se puede calcular el riego porque falta {faltan} en la base de datos. No
        mostramos un valor supuesto: revisa el perfil o inténtalo más tarde.
      </p>
    );
  }

  // Revelado progresivo de los 12 meses: por defecto el actual y los dos
  // siguientes (cubre regar hoy y el ciclo corto que viene). "Ver los otros
  // 9" abre el resto. Mismo patrón que Calendario y Nutrición.
  const destacados = filas.filter((f) => {
    const offset = (f.mes - mesActual + 12) % 12;
    return offset < 3;
  });
  const resto = filas.filter((f) => !destacados.includes(f));
  const visibles = showAll ? [...destacados, ...resto] : destacados;

  return (
    <div className="flex flex-col gap-4">
      <CurvaDemandaHidrica
        especieNombre={especieNombre}
        puntos={filas.map((f) => ({
          mes: MESES_LARGOS[f.mes - 1].slice(0, 3),
          etapa: `${MESES_LARGOS[f.mes - 1]} · ${f.etapa}`,
          litros: f.litros,
          detalle: `${f.litrosMin}–${f.litrosMax} L cada ${f.cadaDias} días${
            f.mantencionEnReposo ? " (reposo: riego de mantención)" : ""
          }`,
        }))}
      />
      <div className="flex flex-col gap-4 rounded-2xl border bg-card px-4 py-3 sm:flex-row sm:items-start sm:gap-4">
        <div className="flex flex-1 flex-col gap-1">
          <Label htmlFor="ficha-edad">Edad del árbol</Label>
          <Select value={String(edadN)} onValueChange={(v) => setEdadN(Number(v) || 4)}>
            <SelectTrigger id="ficha-edad" className="min-h-11 w-full sm:max-w-72">
              {/* Sin hijos, Base UI cae al valor crudo y el trigger pintaba
                  "4" en vez del nombre. Pasándole el nombre a propósito. */}
              <SelectValue>{edad?.nombre ?? "Elige la edad"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(base?.edades ?? []).map((e) => (
                <SelectItem key={e.n} value={String(e.n)}>
                  {e.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {sueloId && suelo ? (
          <div className="flex flex-1 flex-col gap-1 text-sm sm:border-l sm:pl-4">
            <span className="inline-flex items-start gap-1.5 font-semibold"><Droplets className="mt-0.5 size-4 shrink-0 text-primary" /> Cálculo ajustado a suelo {suelo.nombre.toLowerCase()} (×{String(suelo.factor).replace(".", ",")}){edad ? ` y a un árbol ${edad.nombre.toLowerCase()}` : ""} (×{String(edad.factorLitros).replace(".", ",")})</span>
            <span className="text-xs text-muted-foreground">Zona {zonaRiego?.nombre.toLowerCase() ?? "valle central"} · frecuencia ÷{String(zonaRiego.factorClima).replace(".", ",")} · <Link href="/perfil" className="underline underline-offset-2">cambiar comuna en tu perfil</Link></span>
            <Button type="button" variant="outline" size="sm" className="mt-1 w-fit" onClick={onVerSuelo}>
              <Layers data-icon="inline-start" /> Cambiar tipo de suelo
            </Button>
          </div>
        ) : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {visibles.map((f) => {
        const active = f.mes === mesActual;
        const baseVol = `${f.litrosMin}–${f.litrosMax} L`;
        const volAjustado = `${f.litros} L`;
        const baseFreq = f.diasMin === f.diasMax ? `Cada ${f.diasMin} días` : `Cada ${f.diasMin}–${f.diasMax} días`;
        const freqAjustada = `Cada ${f.cadaDias} días`;
        return (
          <Card key={f.mes} className={cn("flex flex-col rounded-2xl", active && "border-primary/40 ring-1 ring-primary/10")}>
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant={active ? "default" : "secondary"} className="rounded-full text-[11px]">{f.etapa}</Badge>
                {active && <Badge className="gap-1 rounded-full text-[11px]"><span className="size-1.5 rounded-full bg-white animate-pulse" /> Este mes</Badge>}
              </div>
              <CardTitle className="text-sm">{MESES_LARGOS[f.mes - 1]}</CardTitle>
              <CardDescription className="text-xs">{freqAjustada} · {volAjustado}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-2 pt-0">
              {/* 2 columnas en vez de 1 también en móvil: a media card
                  (≈150 px) "Frecuencia" + "Base: ..." se partía en 3 líneas y
                  la card quedaba altísima. A 2 columnas cabe en 2 líneas. */}
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-muted/50 px-2 py-1.5">
                  <dt className="text-muted-foreground">Frecuencia</dt>
                  <dd className="font-medium leading-snug">{freqAjustada}</dd>
                  {freqAjustada !== baseFreq ? <dd className="text-muted-foreground">Base: {baseFreq}</dd> : null}
                </div>
                <div className="rounded-lg bg-muted/50 px-2 py-1.5">
                  <dt className="text-muted-foreground">Volumen</dt>
                  <dd className="font-medium leading-snug">{volAjustado}</dd>
                  {volAjustado !== baseVol ? <dd className="text-muted-foreground">Base: {baseVol}</dd> : null}
                </div>
              </dl>
            </CardContent>
          </Card>
        );
      })}
      </div>
      {/* Revelado progresivo: los 12 meses no de golpe, solo si lo pide. */}
      {!showAll && (
        <Button variant="outline" className="w-full rounded-xl" onClick={() => setShowAll(true)}>
          Ver los otros {resto.length} meses <ChevronDown data-icon="inline-end" />
        </Button>
      )}
    </div>
  );
}

/**
 * Placeholder con la misma silueta que el cálculo cargado (curva + selector +
 * 3 meses + botón). Antes era una línea de texto que, al llegar los datos,
 * empujaba ~800 px de contenido de golpe.
 */
function CalculoRiegoSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Cargando base de riego">
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 p-4">
        <Skeleton className="h-5 w-48 rounded-full" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-[240px] w-full rounded-xl sm:h-[280px]" />
      </div>
      <Skeleton className="h-[88px] w-full rounded-2xl" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[150px] rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-9 w-full rounded-xl" />
    </div>
  );
}

function TabSanidad({ san }: { san: FichaEspecie["san"] }) {
  const [abierta, setAbierta] = useState<number | null>(null);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {san.map((s, i) => (
        <div key={i} className={cn("flex flex-col overflow-hidden rounded-2xl border bg-card transition-all", abierta===i && "ring-1 ring-primary/20")}>
          <button type="button" className="flex min-h-14 w-full items-center justify-between gap-2 px-4 text-left" onClick={() => setAbierta(abierta === i ? null : i)}>
            <div className="flex flex-col">
              <span className="text-sm font-semibold">{s.nombre}</span>
              <span className="text-xs text-muted-foreground">{s.epoca}</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="hidden rounded-full sm:inline-flex">{s.epoca.split(" ")[0]}</Badge>
              {abierta===i ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
            </div>
          </button>
          {abierta === i && (
            <div className="flex flex-col gap-3 border-t bg-muted/20 px-4 py-3 text-sm">
              <p><strong>Síntoma:</strong> {s.sintoma}</p>
              <p><strong>Época:</strong> {s.epoca}</p>
              <p className="rounded-xl bg-primary/8 px-3 py-2"><strong className="text-primary">Orgánico:</strong> {s.org}</p>
              <p><strong>Químico:</strong> {s.quim}</p>
              <p className="text-xs leading-relaxed text-muted-foreground"><strong>Fisiología:</strong> {s.fisiologia}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function TabPoda({ poda }: { poda: FichaEspecie["poda"] }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {poda.map((p, i) => (
        <Card key={i} className="flex flex-col rounded-2xl">
          <CardHeader className="pb-2">
            <Badge variant="outline" className="w-fit rounded-full">{p.tipo}</Badge>
            <CardTitle className="text-base">{p.cuando}</CardTitle>
            <CardDescription>{p.que}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-3 pt-0 text-sm">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-muted px-2 py-1.5"><span className="text-muted-foreground">Herramientas</span><div className="font-medium">{p.herr}</div></div>
              <div className="col-span-2 rounded-lg bg-primary/10 px-3 py-2 text-xs leading-relaxed"><strong>Por qué:</strong> {p.porque}</div>
            </div>
            <p className="rounded-xl bg-destructive/10 px-3 py-2 text-xs text-destructive"><strong>Error común:</strong> {p.error}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function TabCosecha({ cos }: { cos: FichaEspecie["cos"] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {Object.entries(cos).map(([k, v]) => (
        <Card key={k} className="rounded-2xl">
          <CardHeader className="pb-2">
            <Badge variant="secondary" className="w-fit rounded-full">{k}</Badge>
          </CardHeader>
          <CardContent className="pt-0"><p className="text-sm leading-relaxed text-muted-foreground">{v}</p></CardContent>
        </Card>
      ))}
    </div>
  );
}

function TabFenologia({ dbKey, zonaId, zona }: { dbKey: string; ficha: FichaEspecie; zonaId: number; zona: ZonaCatalogo | null }) {
  // La zona llega resuelta desde `FichaEspecieView` (una sola lectura del
  // perfil para toda la ficha). Propuesta A: línea de vida del árbol, con las
  // etapas derivadas de los hitos de la macrozona (ver `lib/agronomy/lineaVida.ts`).
  const zonaNombre = zona?.nombre ?? null;
  const entrada = getFenologia(dbKey, zonaId);
  const especie = getEspeciePorDbKey(dbKey);
  const linea = entrada ? construirLineaVida(entrada, { siempreverde: esSiempreverde(especie?.grupo) }) : null;
  if (!entrada || !linea) return <p className="text-sm text-muted-foreground">Sin datos para tu zona {zonaNombre ? `(${zonaNombre})` : ""}.</p>;

  return (
    <div className="flex flex-col gap-4">
      <LineaVidaArbol linea={linea} especieNombre={especie?.nombre ?? dbKey} especieSlug={especie?.slug} zonaNombre={zonaNombre} />
      {entrada.notas ? (
        <p className="rounded-xl bg-muted px-3 py-2 text-xs leading-relaxed text-muted-foreground">{entrada.notas}</p>
      ) : null}
    </div>
  );
}

function TabConsejos({ dbKey }: { dbKey: string }) {
  const consejos = getConsejos(dbKey);
  if (consejos.length === 0) return <p className="text-sm text-muted-foreground">Sin consejos para esta especie.</p>;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {consejos.map((c, i) => (
        <div key={i} className="flex gap-3 rounded-2xl border bg-card p-4">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-ink text-ink-foreground"><Lightbulb className="size-4" /></span>
          <p className="text-sm leading-relaxed">{c}</p>
        </div>
      ))}
    </div>
  );
}

function TabInfo({ dbKey, ficha, zona }: { dbKey: string; ficha: FichaEspecie; zona: ZonaCatalogo | null }) {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <Card className="rounded-2xl lg:col-span-8"><CardHeader><CardTitle className="flex items-center gap-2"><Info className="size-4" /> Botánica</CardTitle></CardHeader><CardContent><Descripcion desc={descConZonas(dbKey, ficha.desc)} /></CardContent></Card>
      {zona ? (
        <Card className="rounded-2xl lg:col-span-4"><CardHeader><CardTitle className="flex items-center gap-2"><MapPinned className="size-4" /> Tu zona: {zona.nombre}</CardTitle><CardDescription>{zona.region} · {zona.clima}</CardDescription></CardHeader><CardContent className="grid grid-cols-2 gap-3 text-sm"><div className="rounded-xl bg-muted px-3 py-2"><span className="text-xs text-muted-foreground">Tª máx</span><div className="font-semibold">{zona.txMax}°C</div></div><div className="rounded-xl bg-muted px-3 py-2"><span className="text-xs text-muted-foreground">Tª mín</span><div className="font-semibold">{zona.tnMin}°C</div></div><div className="rounded-xl bg-muted px-3 py-2"><span className="text-xs text-muted-foreground">Precip.</span><div className="font-semibold">{zona.pp} mm</div></div><div className="rounded-xl bg-muted px-3 py-2"><span className="text-xs text-muted-foreground">Horas frío</span><div className="font-semibold">{zona.hf}</div></div></CardContent></Card>
      ) : null}
    </div>
  );
}

export function FichaEspecieView({
  especie,
  ficha,
  locked = false,
  comunas,
  zonas,
  enPagina = false,
  huertoId = null,
  bloqueoPorPlan = null,
}: {
  /**
   * Con sesión: la ficha está fuera del cupo de especies de su plan. Con esto
   * `locked` invita a subir de plan en vez de a crear la cuenta.
   */
  bloqueoPorPlan?: { motivo: "dificultad" | "cupo"; limite: number | null } | null;
  /** En la página pública el nombre es el h1; dentro del sheet del huerto, h2. */
  enPagina?: boolean;
  /**
   * Huerto en cuya zona se evalúa la ficha al abrirla (desde el mapa o desde
   * las recomendaciones de ese huerto). Sin él, la página lo lee de
   * `?huerto=`, y si no hay, se usa la comuna del perfil.
   */
  huertoId?: string | null;
  especie: Especie;
  ficha: FichaEspecie;
  locked?: boolean;
  /**
   * Catálogo de comunas que carga el servidor (`getComunas()`). Antes la zona
   * de riego salía de `zonaRiegoDeZonaId()`, un `if` sobre el número de zona
   * que estimaba mal en las comunas de borde. Con el catálogo la sabe la
   * tabla, por comuna.
   */
  comunas: ComunaCatalogo[];
  /**
   * Las 20 zonas de `dim_zonas_agro`, también por props y por el mismo motivo.
   *
   * Antes eran un `Record` a nivel de módulo (`ZONAS`), que se podía importar
   * desde cualquier componente cliente sin pedir nada. Al venir de la base eso
   * ya no es posible, y son 20 filas: bajarlas dos veces, una en la ficha y
   * otra en el sheet, no justificaba la vuelta al roundtrip.
   */
  zonas: ZonaCatalogo[];
}) {
  // Una sola lectura de comuna y suelo para toda la ficha. Antes cada tab que
  // necesitaba la zona hacía su propia consulta, y `NutricionGuia` además la
  // congelaba en un inicializador de estado (ver `fix-vincular-perfil-zona`).
  const perfil = usePerfilZona(comunas);
  const { sueloId: sueloPerfil, conSesion, huertos } = perfil;
  // Dónde se evalúa la ficha: la comuna del perfil o la de un huerto. Quien
  // tiene huertos en Pichilemu y en Quillota no puede recibir el mismo
  // veredicto para los dos.
  // `undefined` = el usuario no ha elegido; manda el huerto de origen.
  const [ubicacionElegida, setUbicacionElegida] = useState<string | null | undefined>(undefined);
  const huertoDeUrl = useSyncExternalStore(sinSuscripcion, leerHuertoDeUrl, () => null);
  const huertoPedido = ubicacionElegida !== undefined ? ubicacionElegida : (huertoId ?? huertoDeUrl);
  const indiceComunas = useMemo(() => indicePorComuna(comunas), [comunas]);
  const huertoActivo = huertos.find((h) => h.id === huertoPedido) ?? null;
  const { zonaId, zonaRiegoId, esDefault } = huertoActivo
    ? zonaDeComuna(huertoActivo.comuna, indiceComunas)
    : perfil;
  const comunaEvaluada = huertoActivo?.comuna ?? perfil.comuna;
  const opcionesUbicacion = [
    ...(perfil.comuna ? [{ id: null as string | null, etiqueta: `Mi comuna · ${perfil.comuna}` }] : []),
    ...huertos.map((h) => ({ id: h.id as string | null, etiqueta: `${h.nombre} · ${h.comuna}` })),
  ];
  const idActivo = huertoActivo?.id ?? null;
  // El suelo elegido en Riego › Tipo de suelo se aplica al instante, sin
  // esperar a que el hook vuelva a leer el perfil.
  const [sueloElegido, setSueloElegido] = useState<SueloId | null>(null);
  const sueloId = sueloElegido ?? sueloPerfil;
  // Especie no apta en la zona del usuario: los cuidados (riego, nutrición,
  // fenología de su zona) no se muestran de entrada, para no invitar a
  // plantarla. Se pueden abrir a propósito como referencia de otra zona.
  // El veredicto es el de la comuna evaluada (su clima), no el de toda la zona.
  useRazonesComuna(comunaEvaluada);
  const viabZona = !esDefault ? evaluarEspecieEnZona(especie.dbKey, comunaEvaluada) : undefined;
  const noAptaEnZona = viabZona?.estado === "no";
  const [verComoReferencia, setVerComoReferencia] = useState(false);
  // Las tabs que muestran nombre, clima y temperaturas necesitan el objeto
  // completo, no solo el id. `getFenologia` y `getMacrozona` siguen con el id.
  const zonasPorId = useMemo(() => indicePorZona(zonas), [zonas]);
  const zona = zonasPorId.get(zonaId) ?? null;
  const ref = useTrackedView<HTMLDivElement>({ name: "VIEW_FICHA", especieId: especie.slug });
  const TituloFicha = enPagina ? "h1" : "h2";
  const numero = numeroDe(especie.slug);
  const foto = tipoFoto(especie.imagen);
  const mesActual = useMemo(() => new Date().getMonth(), []);
  const tira = useMemo(() => tiraDeEspecie(especie.dbKey, zona ? getMacrozona(zonaId) : undefined), [especie.dbKey, zona, zonaId]);

  return (
    <div ref={ref} className="flex min-w-0 flex-col gap-5">
      {/* min-w-0 en toda la cadena: dentro de un dialog (grid item) los hijos
          de flex/grid vienen con min-width auto, así que el ancho mínimo del
          carrusel de pestañas se propagaba hacia arriba y el dialog terminaba
          con scroll horizontal en vez de dejar que el carrusel scrollee. */}
      {/* El sobre: foto de estudio al frente, calendario al reverso. */}
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[1.75rem] bg-stage lg:col-span-6 lg:aspect-square">
          {foto === "ninguna" ? (
            <span className="absolute inset-0 flex items-center justify-center text-foreground/15" aria-hidden>
              <Leaf className="size-1/4" strokeWidth={1.25} />
            </span>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={especie.imagen}
              alt={especie.nombre}
              width={800}
              height={800}
              className={cn(
                "h-full w-full",
                foto === "recorte" ? "object-contain p-[12%] mix-blend-multiply dark:mix-blend-normal" : "object-cover",
              )}
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/og.png"; }}
            />
          )}
          <span className={cn("display absolute top-5 left-5 text-4xl tabular-nums", foto === "campo" && "rounded-full bg-background px-3 pt-1.5 pb-0.5")}>{String(numero).padStart(2, "0")}</span>
          {!locked ? (
            <span className="absolute top-5 right-5 rounded-full bg-background px-3 py-1.5 text-[12px] font-semibold">Ficha completa</span>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-6 lg:py-2">
          <div>
            <TituloFicha className="display text-[3.25rem] sm:text-7xl lg:text-[5rem]">{especie.nombre}</TituloFicha>
            <p className="mt-2 text-[15px] text-muted-foreground">
              <i>{ficha.nc}</i> · {especie.grupo} · {especie.dificultad}
            </p>
          </div>
          {especie.descripcion ? (
            <p className="max-w-[56ch] text-[17px] leading-relaxed text-foreground/80">{especie.descripcion}</p>
          ) : null}
          <div className="rounded-3xl border border-border p-4 sm:p-5">
            <p className="mb-3 text-[13px] font-semibold">
              Su año{zona ? ` en ${zona.nombre}` : " en la zona central"}
            </p>
            <TiraMeses meses={tira.meses} mesActual={mesActual} />
          </div>
          <dl className="grid grid-cols-2 gap-x-6 border-t border-border text-[14px]">
            {[
              ["Suelo", ficha.desc["Suelo"]],
              ["Agua", ficha.desc["Requerimiento hídrico"]],
              ["Sol", ficha.desc["Exposición solar"]],
              ["Produce en", ficha.desc["Tiempo hasta producción"]],
            ].map(([k, v]) => (
              <div key={k} className="border-b border-border py-3">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="mt-0.5 font-medium leading-snug">{v ?? "—"}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {!locked && opcionesUbicacion.length > 1 ? (
        <div className="flex flex-col gap-2">
          <p className="text-[13px] font-semibold">Evaluada en</p>
          <div role="radiogroup" aria-label="Zona en que se evalúa la ficha" className="scrollbar-none flex gap-2 overflow-x-auto">
            {opcionesUbicacion.map((o) => (
              <button
                key={o.id ?? "perfil"}
                type="button"
                role="radio"
                aria-checked={o.id === idActivo}
                onClick={() => {
                  setUbicacionElegida(o.id);
                  setVerComoReferencia(false);
                }}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-[13px] whitespace-nowrap transition-colors",
                  o.id === idActivo ? "border-foreground bg-foreground text-background" : "hover:bg-muted/50",
                )}
              >
                {o.etiqueta}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {(() => {
        const tabs = (
          <Tabs defaultValue="calendario" className="w-full min-w-0 gap-4">
            {/* 9 pestañas no caben en 390 px: carrusel táctil con scroll
                oculto y degradados de borde que avisan que hay más. */}
            <div className="relative min-w-0">
              <TabsList className="scrollbar-none w-full justify-start overflow-x-auto">
                {TABS.map((t) => (
                  <TabsTrigger key={t.id} value={t.id} className="shrink-0 gap-1.5 whitespace-nowrap">
                    <t.icon className="size-4" /> {t.l}
                  </TabsTrigger>
                ))}
              </TabsList>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-background to-transparent sm:hidden"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent sm:hidden"
              />
            </div>

            <TabsContent value="calendario"><TabCalendario cal={ficha.cal} /></TabsContent>
            <TabsContent value="riego"><TabRiego dbKey={especie.dbKey} especieNombre={especie.nombre} sueloId={sueloId} zonaRiegoId={zonaRiegoId} conSesion={conSesion} onCambiarSuelo={setSueloElegido} /></TabsContent>
            <TabsContent value="nutricion"><NutricionGuia dbKey={especie.dbKey} especieNombre={especie.nombre} region={zona?.region ?? null} esDefault={esDefault} /></TabsContent>
            <TabsContent value="sanidad"><TabSanidad san={ficha.san} /></TabsContent>
            <TabsContent value="poda"><TabPoda poda={ficha.poda} /></TabsContent>
            <TabsContent value="cosecha"><TabCosecha cos={ficha.cos} /></TabsContent>
            <TabsContent value="fenologia"><TabFenologia dbKey={especie.dbKey} ficha={ficha} zonaId={zonaId} zona={zona} /></TabsContent>
            <TabsContent value="consejos"><TabConsejos dbKey={especie.dbKey} /></TabsContent>
            <TabsContent value="info"><TabInfo dbKey={especie.dbKey} ficha={ficha} zona={zona} /></TabsContent>
          </Tabs>
        );

        if (!locked && noAptaEnZona && !verComoReferencia) {
          return (
            <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
              <p className="flex items-center gap-2 font-semibold">
                <Ban className="size-4 text-destructive" aria-hidden />
                {especie.nombre} no es apto en {comunaEvaluada ? `${comunaEvaluada} (${zona?.nombre ?? "su zona"})` : (zona?.nombre ?? "tu zona")}
              </p>
              <p className="max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
                {viabZona?.razon ? `${viabZona.razon}. ` : ""}No se puede plantar {huertoActivo ? `en ${huertoActivo.nombre}` : "en tus huertos de esta zona"}, y por
                eso no mostramos sus cuidados de riego, nutrición y fenología para ella.
                {opcionesUbicacion.length > 1 ? " Si tienes un huerto en otra zona, elígelo arriba para ver la ficha evaluada allí." : ""}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button render={<Link href={huertoActivo ? `/recomendadas?huerto=${huertoActivo.id}` : "/recomendadas"} />}>Ver especies aptas</Button>
                <Button variant="ghost" onClick={() => setVerComoReferencia(true)}>
                  Ver la ficha igual, como referencia de otra zona
                </Button>
              </div>
            </div>
          );
        }
        if (!locked) return tabs;

        return (
          <Card className="relative overflow-hidden rounded-2xl">
            <div aria-hidden className="pointer-events-none select-none blur-[6px] saturate-50">
              {tabs}
            </div>
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 p-6">
              <div className="flex max-w-sm flex-col items-center gap-3 rounded-2xl border bg-card p-6 text-center shadow-lg">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Lock className="size-6" aria-hidden />
                </span>
                <CardTitle className="text-lg leading-tight">Ficha técnica bloqueada</CardTitle>
                {bloqueoPorPlan ? (
                  <>
                    <CardDescription className="text-sm leading-relaxed">
                      {bloqueoPorPlan.motivo === "dificultad"
                        ? `${especie.nombre} es una especie de cuidado ${especie.dificultad.toLowerCase()}. Tu plan incluye las especies fáciles; las moderadas y avanzadas se abren desde el plan Intermedio.`
                        : `${especie.nombre} no está entre tus ${bloqueoPorPlan.limite ?? ""} especies. Tu plan abre la ficha completa de las especies que elegiste; para sumar otras, pasa a un plan mayor.`}
                    </CardDescription>
                    <AnotarmeFundador origen="limite_especies" className="w-full" />
                    <Link href="/pricing" className="inline-flex min-h-11 items-center text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground">
                      Comparar los planes
                    </Link>
                  </>
                ) : (
                  <>
                    <CardDescription className="text-sm leading-relaxed">
                      Calendario mensual, riego por etapa, nutrición, plagas y poda para {especie.nombre}. Crea tu cuenta gratis para verla completa.
                    </CardDescription>
                    <Button className="w-full" render={<Link href={`/registro?next=/especies/${especie.slug}`} />}>
                      Regístrate gratis
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      ¿Ya tienes cuenta?{" "}
                      <Link href="/login" className="font-medium underline underline-offset-2">
                        Inicia sesión
                      </Link>
                    </p>
                  </>
                )}
              </div>
            </div>
          </Card>
        );
      })()}
    </div>
  );
}
