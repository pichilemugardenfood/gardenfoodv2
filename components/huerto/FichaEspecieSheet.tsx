"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { repararTexto } from "@/lib/texto/mojibake";
import Link from "next/link";
import { ChevronRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FichaEspecieView } from "@/components/especies/FichaEspecieView";
import { getEspeciePorDbKey, getFicha, urlFichaEspecie } from "@/lib/agronomy";
import {
  COLUMNAS_CLIMA_ZONA,
  COLUMNAS_ZONA,
  zonaDesdeClima,
  type ComunaCatalogo,
  type ZonaCatalogo,
} from "@/lib/agronomy/catalogo";
import { createClient } from "@/lib/supabase/client";

/**
 * El catálogo de comunas se pide al abrir el sheet, no antes.
 *
 * En la página de la ficha lo carga el servidor y llega por props, pero acá
 * sería otra cosa: `BotonFichaEspecie` se usa en muchas pantallas y el sheet
 * casi siempre está cerrado. Pasarlo por props obligaría a bajar 346 filas en
 * cada una aunque nadie lo abra. Se leen de `dim_comunas` cuando se abre, que
 * tiene lectura pública para anon.
 *
 * Sigue habiendo una sola fuente: la tabla. Esto no duplica el catálogo, solo
 * decide cuándo traerlo.
 */
function useCatalogosAlAbrir(): { comunas: ComunaCatalogo[] | null; zonas: ZonaCatalogo[] | null } {
  const [comunas, setComunas] = useState<ComunaCatalogo[] | null>(null);
  const [zonas, setZonas] = useState<ZonaCatalogo[] | null>(null);
  useEffect(() => {
    let active = true;
    const supabase = createClient();
    void supabase
      .from("dim_comunas")
      .select("comuna, region, zona_agro_id, zona_riego_id")
      .then(({ data }) => {
        if (!active || !data) return;
        setComunas(
          data.map((r) => ({
            comuna: r.comuna as string,
            region: r.region as string,
            // `null` y no `?? 7`: la tabla tiene 217 comunas sin zona y
            // disfrazarlas de zona 7 haría que la ficha mostrara Santiago
            // Norte como si fuera su zona. Ver `catalogo.ts`.
            zonaId: r.zona_agro_id == null ? null : Number(r.zona_agro_id),
            zonaRiegoId: (r.zona_riego_id as string) || "C1",
            zonaAgroId: String(r.zona_agro_id ?? ""),
          })),
        );
      });
    void Promise.all([
      supabase.from("dim_zonas_agro").select(COLUMNAS_ZONA).order("zona_agro_id"),
      supabase.from("fact_clima_zona").select(COLUMNAS_CLIMA_ZONA),
    ]).then(([z, c]) => {
      if (!active || !z.data) return;
      const porZona = new Map((c.data ?? []).map((r) => [Number(r.zona_agro_id), r]));
      setZonas(z.data.map((r) => zonaDesdeClima(r, porZona.get(Number(r.zona_agro_id)), repararTexto)));
    });
    return () => {
      active = false;
    };
  }, []);
  return { comunas, zonas };
}

function ContenidoFicha({ dbKey, huertoId }: { dbKey: string; huertoId: string | null }) {
  const especie = getEspeciePorDbKey(dbKey);
  const ficha = getFicha(dbKey);
  const { comunas, zonas } = useCatalogosAlAbrir();
  if (!especie || !ficha) {
    return <p className="text-sm text-muted-foreground">No encontramos la ficha de esta especie.</p>;
  }
  if (!comunas || !zonas) {
    return <FichaSkeleton />;
  }
  // En /huerto el usuario está autenticado: contenido completo, sin lock.
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <FichaEspecieView especie={especie} ficha={ficha} locked={false} comunas={comunas} zonas={zonas} huertoId={huertoId} />
      <Button
        variant="outline"
        className="min-h-11 w-full"
        render={
          <Link href={huertoId ? `${urlFichaEspecie(dbKey)}?huerto=${encodeURIComponent(huertoId)}` : urlFichaEspecie(dbKey)} />
        }
      >
        <ExternalLink data-icon="inline-start" /> Abrir página completa de la ficha
      </Button>
    </div>
  );
}

/**
 * Silueta de la ficha mientras llega el catálogo: foto sobre el escenario a la
 * izquierda, nombre, descripción y calendario a la derecha (apilado en móvil).
 * Antes era una línea de texto y el contenido entraba de golpe.
 */
function FichaSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.1fr]" aria-busy="true" aria-label="Cargando ficha">
      <Skeleton className="aspect-[4/5] w-full rounded-[1.35rem] md:aspect-square" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-14 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
        </div>
        <Skeleton className="h-40 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Botón “Ver ficha” que abre la especie en un sheet sobre la misma página.
 *  Preserva el estado del mapa (zoom, polígono, modo marca) al cerrar. */
export function BotonFichaEspecie({
  dbKey,
  nombre,
  huertoId = null,
  variante = "boton",
  texto,
  className = "",
  children,
}: {
  dbKey: string;
  nombre: string;
  /** Huerto desde el que se abre: la ficha se evalúa en su zona, no en la del perfil. */
  huertoId?: string | null;
  variante?: "boton" | "chip";
  texto?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        title={`Ver ficha de ${nombre}`}
        className={
          (variante === "chip"
            ? "inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-xs transition-colors hover:bg-muted/50 "
            : "inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-center text-sm font-medium text-muted-foreground transition-[transform,background-color,color] duration-150 ease-out select-none hover:bg-muted/50 hover:text-foreground active:scale-[0.97] motion-reduce:active:scale-100 ") +
          className
        }
      >
        {children ?? texto ?? (variante === "chip" ? nombre : (
          <>
            Ver ficha de la especie <ChevronRight className="size-4" aria-hidden />
          </>
        ))}
      </button>
      <Dialog open={abierto} onOpenChange={setAbierto}>
        {/* `fill`: la ficha carga por etapas y tiene pestañas; con alto fijo
            nada de eso mueve el modal. */}
        <DialogContent variant="panel" fill className="sm:w-[min(96vw,56rem)]">
          <DialogHeader>
            <DialogTitle>Ficha de {nombre}</DialogTitle>
            <DialogDescription>Cuidados de la especie. Cierra para volver a tu huerto sin perder el mapa.</DialogDescription>
          </DialogHeader>
          <DialogBody>{abierto ? <ContenidoFicha dbKey={dbKey} huertoId={huertoId} /> : null}</DialogBody>
        </DialogContent>
      </Dialog>
    </>
  );
}
