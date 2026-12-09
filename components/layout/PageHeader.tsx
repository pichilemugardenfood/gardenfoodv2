import { cn } from "@/lib/utils";

/** Medidas del título y la bajada, para pantallas con encabezado propio. */
export const claseTituloPagina =
  "font-heading text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-[1.75rem]";
export const claseBajadaPagina = "max-w-prose text-sm text-pretty text-muted-foreground sm:text-[15px]";

/**
 * Encabezado único de las pantallas de la app (zona autenticada).
 *
 * Cada página armaba el suyo: tamaños de 2xl, 3xl y 1.9rem, grosores
 * distintos, a veces sin h1. Saltar de una sección a otra se sentía como
 * cambiar de sitio. Aquí vive la única medida: título `font-heading` 600
 * (las pantallas de app no usan la voz `display`, ver DESIGN.md), bajada en
 * muted con medida de lectura, y un hueco para acciones a la derecha.
 */
export function PageHeader({
  titulo,
  descripcion,
  acciones,
  children,
  className,
}: {
  titulo: React.ReactNode;
  descripcion?: React.ReactNode;
  /** Botones o chips alineados al título (a la derecha desde sm). */
  acciones?: React.ReactNode;
  /** Contenido extra bajo la bajada (chips de contexto, avisos). */
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <h1 className={claseTituloPagina}>
          {titulo}
        </h1>
        {acciones ? <div className="flex shrink-0 items-center gap-2">{acciones}</div> : null}
      </div>
      {descripcion ? (
        <p className={claseBajadaPagina}>{descripcion}</p>
      ) : null}
      {children}
    </header>
  );
}

/** Silueta del encabezado, con las mismas medidas, para las pantallas de carga. */
export function PageHeaderSkeleton({ conDescripcion = true }: { conDescripcion?: boolean }) {
  return (
    <div className="flex flex-col gap-2" aria-hidden>
      <div className="h-8 w-56 animate-pulse rounded-md bg-muted sm:h-9" />
      {conDescripcion ? <div className="h-4 w-full max-w-md animate-pulse rounded-md bg-muted" /> : null}
    </div>
  );
}
