"use client";

import { useEffect, useState } from "react";
import { repararTexto } from "@/lib/texto/mojibake";
import Link from "next/link";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
    return <p className="text-sm text-muted-foreground">Cargando ficha…</p>;
  }
  // En /huerto el usuario está autenticado: contenido completo, sin lock.
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <FichaEspecieView especie={especie} ficha={ficha} locked={false} comunas={comunas} zonas={zonas} huertoId={huertoId} />
      <Link
        href={huertoId ? `${urlFichaEspecie(dbKey)}?huerto=${encodeURIComponent(huertoId)}` : urlFichaEspecie(dbKey)}
        className="text-center text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        Abrir página completa de la ficha →
      </Link>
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
            : "w-full rounded-full border px-3 py-2 text-center text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground ") +
          className
        }
      >
        {children ?? texto ?? (variante === "chip" ? nombre : "Ver ficha de la especie →")}
      </button>
      <Dialog open={abierto} onOpenChange={setAbierto}>
        {/* Alto fijo (no max-h): el popup va centrado con translate -50%, así
            que cada cambio de alto del contenido (carga, pestañas) lo
            recentraba y el modal entero saltaba. El scroll vive en el cuerpo,
            no en el popup: la barra queda bajo el encabezado y lejos de las
            esquinas redondeadas, y el encabezado no se va con el scroll. */}
        <DialogContent className="flex h-[88dvh] w-[min(96vw,56rem)] flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[56rem] sm:p-0">
          <DialogHeader className="shrink-0 border-b px-5 pt-5 pb-4 pr-12 sm:px-6 sm:pt-6 sm:pr-14">
            <DialogTitle>Ficha de {nombre}</DialogTitle>
            <DialogDescription>Cuidados de la especie. Cierra para volver a tu huerto sin perder el mapa.</DialogDescription>
          </DialogHeader>
          <div className="scrollbar-fino min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-5 [scrollbar-gutter:stable] sm:px-6 sm:pb-6">
            {abierto ? <ContenidoFicha dbKey={dbKey} huertoId={huertoId} /> : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
