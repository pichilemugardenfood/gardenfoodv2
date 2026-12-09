import { Skeleton } from "@/components/ui/skeleton";
import { PageHeaderSkeleton } from "@/components/layout/PageHeader";

/*
 * Pantallas de carga entre secciones.
 *
 * Las páginas del dashboard leen de Supabase en el servidor antes de pintar.
 * Sin `loading.tsx`, al tocar la barra inferior no pasaba nada visible hasta
 * que llegaba la página nueva: la sensación de "página web" más fuerte de la
 * app. Con estas siluetas el cambio es inmediato (Next las precarga junto con
 * el enlace) y el contenido entra en su lugar sin mover el encabezado.
 */

/** Silueta general: encabezado, un bloque principal y una fila de tarjetas. */
export function PantallaCargando({ etiqueta = "Cargando" }: { etiqueta?: string }) {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label={etiqueta}>
      <PageHeaderSkeleton />
      <Skeleton className="h-56 w-full rounded-2xl sm:h-64" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

/** Huerto: chip de zona, saludo, la franja de cifras y el lienzo del mapa. */
export function PantallaCargandoHuerto() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Cargando tu huerto">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-32 rounded-full" />
        <Skeleton className="h-8 w-64 sm:h-9" />
      </div>
      <Skeleton className="h-24 w-full rounded-2xl" />
      <Skeleton className="h-[420px] w-full rounded-2xl sm:h-[520px]" />
    </div>
  );
}
